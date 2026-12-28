import { rename } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const from = path.join(root, "../public/assets-spa/index.html")
const to = path.join(root, "../public/spa.html")

await rename(from, to)
console.log("SPA entry moved to public/spa.html")
