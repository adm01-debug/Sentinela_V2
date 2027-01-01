// Em teste o handler e exportado pela propria edge (handleRequest); nada abre porta.
export function serve(_handler: (req: Request) => Promise<Response>) {}
