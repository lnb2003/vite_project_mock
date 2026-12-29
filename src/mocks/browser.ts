import { http } from 'msw'
import { setupWorker } from 'msw/browser'
import { accessHandlers } from './access'
import { catalogHandlers } from './catalog'
import { failure } from './routes'

export const handlers = [
  ...accessHandlers,
  ...catalogHandlers,
  http.all('/api/admin/*', () => failure(404, '演示接口不存在', 404)),
]

export const worker = setupWorker(...handlers)
