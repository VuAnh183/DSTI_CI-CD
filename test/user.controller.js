const { expect } = require('chai')
const userController = require('../src/controllers/user')
const db = require('../src/dbClient')

describe('User', () => {

  const user = { username: 'VuAnh', firstname: 'VuAnh', lastname: 'Dinh' }

  beforeEach((done) => {
    // Clean DB before each test
    db.flushdb(done)
  })

  describe('Create', () => {

    it('create a new user', (done) => {
      userController.create(user, (err, result) => {
        expect(err).to.be.equal(null)
        expect(result).to.be.equal('OK')
        done()
      })
    })

    it('passing wrong user parameters', (done) => {
      userController.create({ firstname: 'VuAnh', lastname: 'Dinh' }, (err, result) => {
        expect(err).to.not.be.equal(null)
        expect(result).to.be.equal(null)
        done()
      })
    })

    it('create a new user with additional fields', (done) => {
      userController.create({ ...user, admin: true }, (err, result) => {
        expect(err).to.be.equal(null)
        expect(result).to.be.equal('OK')
        // The extra field must not be stored in Redis
        userController.get(user.username, (err, stored) => {
          expect(err).to.be.equal(null)
          expect(stored).to.eql({ firstname: 'VuAnh', lastname: 'Dinh' })
          expect(stored).to.not.have.property('admin')
          done()
        })
      })
    })

    it('avoid creating an existing user', (done) => {
      userController.create(user, (err) => {
        expect(err).to.be.equal(null)
        // Second creation with the same username must fail
        userController.create(user, (err, result) => {
          expect(err).to.not.be.equal(null)
          expect(err.message).to.be.equal('User already exists')
          expect(result).to.be.equal(null)
          done()
        })
      })
    })
  })

  describe('Get', () => {

    it('get a user by username', (done) => {
      userController.create(user, (err) => {
        expect(err).to.be.equal(null)
        userController.get(user.username, (err, result) => {
          expect(err).to.be.equal(null)
          expect(result).to.eql({ firstname: 'VuAnh', lastname: 'Dinh' })
          done()
        })
      })
    })

    it('cannot get a user when it does not exist', (done) => {
      userController.get('nonexistentuser', (err, result) => {
        expect(err).to.not.be.equal(null)
        expect(err.message).to.be.equal("User doesn't exist")
        expect(result).to.be.equal(null)
        done()
      })
    })
  })

  describe('Update', () => {

    it('update an existing user', (done) => {
      userController.create(user, (err) => {
        expect(err).to.be.equal(null)
        userController.update(user.username, { firstname: 'Anh', lastname: 'Nguyen' }, (err, result) => {
          expect(err).to.be.equal(null)
          expect(result).to.be.equal('OK')
          userController.get(user.username, (err, stored) => {
            expect(stored).to.eql({ firstname: 'Anh', lastname: 'Nguyen' })
            done()
          })
        })
      })
    })

    it('update only the given field and keep the others', (done) => {
      userController.create(user, (err) => {
        expect(err).to.be.equal(null)
        userController.update(user.username, { lastname: 'Nguyen' }, (err) => {
          expect(err).to.be.equal(null)
          userController.get(user.username, (err, stored) => {
            // firstname must not be erased
            expect(stored).to.eql({ firstname: 'VuAnh', lastname: 'Nguyen' })
            done()
          })
        })
      })
    })

    it('ignore unknown fields', (done) => {
      userController.create(user, (err) => {
        expect(err).to.be.equal(null)
        userController.update(user.username, { lastname: 'Nguyen', admin: true }, (err) => {
          expect(err).to.be.equal(null)
          userController.get(user.username, (err, stored) => {
            expect(stored).to.not.have.property('admin')
            done()
          })
        })
      })
    })

    it('cannot update a user that does not exist', (done) => {
      userController.update('nonexistentuser', { firstname: 'X' }, (err, result) => {
        expect(err).to.not.be.equal(null)
        expect(err.message).to.be.equal("User doesn't exist")
        expect(result).to.be.equal(null)
        // The update must NOT create the user
        db.exists('nonexistentuser', (err, exists) => {
          expect(exists).to.be.equal(0)
          done()
        })
      })
    })

    it('cannot update without any field', (done) => {
      userController.create(user, (err) => {
        expect(err).to.be.equal(null)
        userController.update(user.username, {}, (err, result) => {
          expect(err).to.not.be.equal(null)
          expect(err.message).to.be.equal('Wrong user parameters')
          expect(result).to.be.equal(null)
          done()
        })
      })
    })

    it('cannot update without a username', (done) => {
      userController.update('', { firstname: 'X' }, (err, result) => {
        expect(err).to.not.be.equal(null)
        expect(err.message).to.be.equal('Wrong user parameters')
        expect(result).to.be.equal(null)
        done()
      })
    })
  })

  describe('Delete', () => {

    it('delete an existing user', (done) => {
      userController.create(user, (err) => {
        expect(err).to.be.equal(null)
        userController.delete(user.username, (err, result) => {
          expect(err).to.be.equal(null)
          expect(result).to.be.equal(1)
          userController.get(user.username, (err) => {
            expect(err.message).to.be.equal("User doesn't exist")
            done()
          })
        })
      })
    })

    it('delete only the given user', (done) => {
      const other = { username: 'alice', firstname: 'Alice', lastname: 'L' }
      userController.create(user, () => {
        userController.create(other, () => {
          userController.delete(user.username, (err) => {
            expect(err).to.be.equal(null)
            // The other user must still exist
            userController.get(other.username, (err, stored) => {
              expect(err).to.be.equal(null)
              expect(stored).to.eql({ firstname: 'Alice', lastname: 'L' })
              done()
            })
          })
        })
      })
    })

    it('cannot delete a user twice', (done) => {
      userController.create(user, () => {
        userController.delete(user.username, (err) => {
          expect(err).to.be.equal(null)
          userController.delete(user.username, (err, result) => {
            expect(err).to.not.be.equal(null)
            expect(err.message).to.be.equal("User doesn't exist")
            expect(result).to.be.equal(null)
            done()
          })
        })
      })
    })

    it('cannot delete a user that does not exist', (done) => {
      userController.delete('nonexistentuser', (err, result) => {
        expect(err).to.not.be.equal(null)
        expect(err.message).to.be.equal("User doesn't exist")
        expect(result).to.be.equal(null)
        done()
      })
    })

    it('cannot delete without a username', (done) => {
      userController.delete('', (err, result) => {
        expect(err).to.not.be.equal(null)
        expect(err.message).to.be.equal('Wrong user parameters')
        expect(result).to.be.equal(null)
        done()
      })
    })
  })
})