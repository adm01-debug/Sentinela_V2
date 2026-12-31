// serve() do Deno std: em teste o handler e exportado pela propria edge
// (handleRequest), entao aqui nada precisa ser ligado a uma porta.
export function serve(_handler: (req: Request) => Promise<Response>) {}
