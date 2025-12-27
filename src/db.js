import pkg from 'pg'

const {Pool} = pkg

export const pool = new Pool({
    host: 'localhost',
    port: '5432',
    user: 'root',
    password: 'root',
    database: 'chat-app'
})