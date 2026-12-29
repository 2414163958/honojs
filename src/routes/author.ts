import { Hono } from "hono"
import z from "zod"
import { sValidator } from '@hono/standard-validator'
import { db } from "../db/db.ts"
import { AuthorTable } from "../db/schema.ts"
import { eq } from "drizzle-orm"
import { apiKeyAuth, type ApiKeyEnv } from "../middleware/auth.ts"


const app = new Hono()

const protectedApp = new Hono<ApiKeyEnv>()
protectedApp.use(apiKeyAuth)

const createAuthorSchema = z.object({
  name:z.string().min(1).max(100),
  birthday:z.coerce.date().optional()
})

const updateAuthorSchema = z.object({
  name:z.string().min(1).max(100).optional(),
  birthday:z.coerce.date().nullable().optional()
})


protectedApp.get('/', async (c) => {

  const authors = await db.query.AuthorTable.findMany()
  return c.json(authors,200)
})

protectedApp.get('/:id',async (c)=>{
  const id = c.req.param('id')
  const author = await db.query.AuthorTable.findFirst({
    where:{
      id
    }
  })
  if(!author){
    return c.json({message:'author not found'},404)
  }
  return c.json(author,200)
})

protectedApp.post('/',sValidator("json",createAuthorSchema),async (c)=>{
  const data = c.req.valid('json')

  const [author] = await db.insert(AuthorTable).values(data).returning()
  return c.json(author,201)
})

protectedApp.put('/:id',sValidator("json",updateAuthorSchema),async (c)=>{
  const id = c.req.param('id')
  const data = c.req.valid('json')

  const [author] = await db.update(AuthorTable).set(data).where(eq(AuthorTable.id,id)).returning()
  if(!author){
    return c.json({message:'author not found'},404)
  }

  return c.json(author,201)
})

protectedApp.delete('/:id', async (c)=>{
  const id = c.req.param('id')

  await db.delete(AuthorTable).where(eq(AuthorTable.id,id))

  return c.body(null,204)
})


app.route('/',protectedApp)

export default app