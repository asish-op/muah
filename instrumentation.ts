// Cleanup also runs after a restart. Access checks never depend on this timer.
export async function register(){
  if(process.env.NEXT_RUNTIME!=='nodejs')return
  const {sweep}=await import('./lib/share-store')
  const scope=globalThis as typeof globalThis & {muahTimer?:NodeJS.Timeout}
  if(scope.muahTimer)return
  const run=()=>void sweep().catch(()=>console.error('Could not clean up shared photos. Check MUAH_SHARE_DIR.'))
  run()
  scope.muahTimer=setInterval(run,15*60*1000)
  scope.muahTimer.unref()
}
