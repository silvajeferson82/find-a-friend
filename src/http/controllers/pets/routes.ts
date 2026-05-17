import type { FastifyInstance } from 'fastify'
import { verifyJWT } from '../../middlewares/verify-jwt'
import { verifyUserRole } from '@/http/middlewares/verify-user-role'
import { create } from './create'
import { list } from './list'
import { details } from './details'

export async function petsRoutes(app: FastifyInstance) {
  app.post('/pets', { onRequest: [verifyJWT, verifyUserRole('ADMIN')] }, create)

  app.get('/pets', list)
  app.get('/pets/:petId', details)
}
