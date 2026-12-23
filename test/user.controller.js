const { expect } = require('chai')
const userController = require('../src/controllers/user')
const db = require('../src/dbClient')

describe('User', () => {
  
  beforeEach(() => {
    // Clean DB before each test
    db.flushdb()
  })

  describe('Create', () => {

    it('create a new user', (done) => {
      const user = {
        username: 'sergkudinov',
        firstname: 'Sergei',
        lastname: 'Kudinov'
      }
      userController.create(user, (err, result) => {
        expect(err).to.be.equal(null)
        expect(result).to.be.equal('OK')
        done()
      })
    })

    it('create a new user with additional fields', (done) => {
      const user = {
        username: 'VuAnh',
        firstname: 'VuAnh',
        lastname: 'Dinh',
        admin: true
      }
      
      userController.create(user, (err, result) => {
        expect(err).to.be.equal(null)
        expect(result).to.be.equal('OK')
        userController.get(user.username, (err, stored) => {
          expect(err).to.be.equal(null)
          expect(stored).to.eql({ firstname: 'VuAnh', lastname: 'Dinh' })
          expect(stored).to.not.have.property('admin')
          done()
        })
      })
    })

    it('passing wrong user parameters', (done) => {
      const user = {
        firstname: 'Sergei',
        lastname: 'Kudinov'
      }
      userController.create(user, (err, result) => {
        expect(err).to.not.be.equal(null)
        expect(result).to.be.equal(null)
        done()
      })
    })

    // it('avoid creating an existing user', (done)=> {
    //   // TODO create this test
    //   // Warning: the user already exists
    //   done()
    // })
  })

  // TODO Create test for the get method
  describe('Get', ()=> {
    
    it('get a user by username', (done) => {
      // 1. First, create a user to make this unit test independent from the others
      // 2. Then, check if the result of the get method is correct
      const test_user = {
        username: 'VuAnh',
        firstname: 'VuAnh',
        lastname: 'Dinh'
      }

      userController.create(test_user, (err, result) => {
        expect(err).to.be.equal(null)
        expect(result).to.be.equal('OK')

        userController.get(test_user.username, (err, result) => {
          expect(err).to.be.equal(null)
          expect(result).to.deep.equal({
            firstname: test_user.firstname,
            lastname: test_user.lastname
          })
          done()
        })
      })
    })
  
    it('cannot get a user when it does not exist', (done) => {
      // Chech with any invalid user
      userController.get('nonexistentuser', (err, result) => {
        expect(err).to.not.be.equal(null)
        expect(result).to.be.equal(null)
        done()
      })
    })
  
  })
})
