import Link from 'next/link';
export default function About() {
  return <main className="page narrow"><article className="window about">
      <span className="mono">MUAH.CAM / ABOUT</span>
      <h1>Love at first flash.</h1>
      <p>Remember crowding into a booth, trying to fit everyone in before the flash? That’s the idea behind muah.cam. Bring your friends, a webcam or a few pictures you already love.</p>
      <h2>Where do my photos go?</h2>
      <p>Photos, edits and recordings stay in this browser unless you choose to share them. The booth saves unfinished strips here automatically. Choose Resume draft or Discard when you return, or manage them in Gallery under Drafts. On a shared device, anyone using this browser profile can open local saves. Download a copy of any favourites you want to keep. Clearing browser data, using private browsing or running low on storage can erase local saves.</p>
      <h2>When is my camera on?</h2>
      <p>You choose when to turn it on. Leaving the booth stops the stream. To use a webcam, open the site on HTTPS or localhost and allow camera access. You can also use uploads without granting permission.</p>
      <h2>How do share links work?</h2>
      <p>Create a link to upload one encrypted copy to this site for seven days. Anyone with the full link can download it. To stop new downloads, revoke it under Gallery → Links in the browser you used to create it. Deleting a gallery save does not revoke its link. A downloaded copy can outlast the link.</p><h2>How does Live Photo work?</h2><p>Turn on Live Photo in Photo mode to capture the 1.5 seconds before and after each shot. Fill other slots with stills or more Live Photos. Play the strip in the editor, trim individual shots, delay their start, freeze them or choose cover frames. Finish the print to download a silent GIF or a full-resolution still. A shared strip plays in the browser.</p>
      <Link href="/booth" className="btn pink">Enter the Booth</Link>
    </article></main>;
}
