// Windows workaround: retry fs.rename on EPERM/EBUSY/EACCES (file briefly locked by AV/indexer).
// Also falls back to copy+unlink when rename keeps failing (common when another process holds
// a handle to the destination file on Windows).
const fs = require("fs")

const RETRYABLE = new Set(["EPERM", "EBUSY", "EACCES", "EEXIST"])
const MAX_RETRIES = 20
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const delay = (i) => Math.min(50 * (i + 1), 250) // 50..250ms

async function copyThenUnlink(from, to) {
  await fs.promises.copyFile(from, to)
  try {
    await fs.promises.unlink(from)
  } catch {
    // Best-effort cleanup of the temp source; the destination already has the new content.
  }
}

function copyThenUnlinkSync(from, to) {
  fs.copyFileSync(from, to)
  try {
    fs.unlinkSync(from)
  } catch {
    // Best-effort cleanup of the temp source; the destination already has the new content.
  }
}

const origPromisesRename = fs.promises.rename.bind(fs.promises)
fs.promises.rename = async (from, to) => {
  for (let i = 0; ; i++) {
    try {
      return await origPromisesRename(from, to)
    } catch (e) {
      if (!RETRYABLE.has(e.code) || i >= MAX_RETRIES) {
        // Final fallback: copy+unlink works even when the destination handle is held in ways
        // that block atomic rename on Windows (as long as we can overwrite/write the dest).
        if (RETRYABLE.has(e.code)) {
          try {
            return await copyThenUnlink(from, to)
          } catch {
            throw e
          }
        }
        throw e
      }
      await sleep(delay(i))
    }
  }
}

const origRename = fs.rename
fs.rename = function (from, to, cb) {
  let i = 0
  const attempt = () =>
    origRename(from, to, (err) => {
      if (err && RETRYABLE.has(err.code) && i++ < MAX_RETRIES) {
        return setTimeout(attempt, delay(i - 1))
      }
      if (err && RETRYABLE.has(err.code)) {
        // Final fallback: copy+unlink.
        fs.copyFile(from, to, (copyErr) => {
          if (copyErr) return cb(err)
          fs.unlink(from, () => cb(null))
        })
        return
      }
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
      if (!RETRYABLE.has(e.code) || i >= MAX_RETRIES) {
        if (RETRYABLE.has(e.code)) {
          try {
            return copyThenUnlinkSync(from, to)
          } catch {
            throw e
          }
        }
        throw e
      }
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, delay(i))
    }
  }
}
