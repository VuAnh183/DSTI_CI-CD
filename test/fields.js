const { expect } = require('chai')
const { ignoredFields, ALLOWED_FIELDS } = require('../src/utils/fields')

describe('ignoredFields', () => {

  it('return an empty list when all fields are allowed', () => {
    const body = { username: 'VuAnh', firstname: 'VuAnh', lastname: 'Dinh' }
    expect(ignoredFields(body)).to.eql([])
  })

  it('return the unknown fields', () => {
    const body = { username: 'VuAnh', firstname: 'VuAnh', admin: true, role: 'root' }
    expect(ignoredFields(body)).to.eql(['admin', 'role'])
  })

  it('return an empty list for an empty body', () => {
    expect(ignoredFields({})).to.eql([])
  })

  it('return an empty list when the body is undefined', () => {
    expect(ignoredFields(undefined)).to.eql([])
  })

  it('accept a custom list of allowed fields', () => {
    const body = { username: 'alice', firstname: 'A' }
    expect(ignoredFields(body, ['firstname', 'lastname'])).to.eql(['username'])
  })

  it('expose the default allowed fields', () => {
    expect(ALLOWED_FIELDS).to.eql(['username', 'firstname', 'lastname'])
  })
})