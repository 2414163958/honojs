import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import author from './routes/author.ts'

const app = new Hono()

app.route('/authors',author)

serve({
  fetch: app.fetch,
  port: 3000
}, (info) => {
  console.log(`Server is running on http://localhost:${info.port}`)
})
