import { makePrint } from './prints.js'
self.onmessage = ({ data: i }) => {
  const bitmap = makePrint(i)
  self.postMessage({ i, bitmap }, [bitmap])
}
