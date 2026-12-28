import { Hono } from "hono"

const app = new Hono()


const authors = [
  {id:1,name:'qq'},
  {id:2,name:'wx'}
]
app.get('/', (c) => {
  return c.json(authors,200)
})

app.get('/:id',(c)=>{
  const id = c.req.param('id')
  const author = authors.find(author=>author.id===parseInt(id))
  if(!author){
    return c.json({message:'author not found'},404)
  }
  return c.json(author,200)
})

export default app