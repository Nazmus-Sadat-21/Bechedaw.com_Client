// Windows workaround: retry fs.rename on EPERM/EBUSY/EACCES (file briefly locked by AV/indexer).
const fs = require("fs")

const RETRYABLE = new Set(["EPERM", "EBUSY", "EACCES"])
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const origPromisesRename = fs.promises.rename.bind(fs.promises)
fs.promises.rename = async (from, to) => {
  for (let i = 0; ; i++) {
    try {
      return await origPromisesRename(from, to)
    } catch (e) {
      if (!RETRYABLE.has(e.code) || i >= 10) throw e
      await sleep(30 * (i + 1))
    }
  }
}

const origRename = fs.rename
fs.rename = function (from, to, cb) {
  let i = 0
  const attempt = () =>
    origRename(from, to, (err) => {
      if (err && RETRYABLE.has(err.code) && i++ < 10) return setTimeout(attempt, 30 * i)
      cb(err)
    })
  attempt()
}

const origRenameSync = fs.renameSync
fs.renameSync = function (from, to) {
  for (let i = 0; ; i++) {
    try {
      return origRenameSync(from, to)
    } catch (e) {
      if (!RETRYABLE.has(e.code) || i >= 10) throw e
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 30 * (i + 1))
    }
  }
}
