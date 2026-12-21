import { useEffect, useRef, useState } from 'react';
import { LockKeyhole, Users } from 'lucide-react';
const enabled = process.env.NEXT_PUBLIC_ROOMS === '1';
const options: RTCConfiguration = {
  iceServers: []
};
if (process.env.NEXT_PUBLIC_STUN) options.iceServers!.push({
  urls: process.env.NEXT_PUBLIC_STUN
});
if (process.env.NEXT_PUBLIC_TURN) options.iceServers!.push({
  urls: process.env.NEXT_PUBLIC_TURN,
  username: process.env.NEXT_PUBLIC_TURN_USER,
  credential: process.env.NEXT_PUBLIC_TURN_CREDENTIAL
});
async function api(payload: object) {
  const r = await fetch('/api/room', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload),
    keepalive: true
  });
  const data = await r.json();
  if (!r.ok) throw Error(data.error || 'Room unavailable.');
  return data;
}
export default function Room({
  camera,
  remotes,
  shoot,
  busy,
  notify
}: {
  camera?: MediaStream;
  remotes: React.RefObject<HTMLVideoElement[]>;
  shoot: (at: number) => void;
  busy: boolean;
  notify: (msg: string) => void;
}) {
  const [invite, set] = useState(''),
    [session, join] = useState<{
      key: string;
      id: string;
    }>(),
    [num, count] = useState(0),
    [waiting, wait] = useState(false);
  const latest = useRef({
    shoot,
    busy
  });
  latest.current = {
    shoot,
    busy
  };
  useEffect(() => {
    set(new URLSearchParams(location.search).get('room') || '');
  }, []);
  useEffect(() => {
    if (!session || !camera) {
      join(undefined);
      return;
    }
    const pcs = new Map<string, RTCPeerConnection>(),
      videos = new Map<string, HTMLVideoElement>(),
      pending = new Map<string, RTCIceCandidateInit[]>();
    let dead = false,
      t = 0;
    const sync = () => {
      remotes.current = [...videos.values()];
      count(videos.size);
    };
    const send = (to: string, kind: string, body: unknown) => api({
      ...session,
      to,
      kind,
      body
    });
    async function poll() {
      try {
        const {
          peers,
          events,
          now
        } = await api({
          ...session,
          kind: 'poll'
        });
        if (dead) return;
        for (const [id, pc] of pcs) if (!peers.includes(id)) {
          pc.close();
          pcs.delete(id);
          videos.delete(id);
          sync();
        }
        for (const id of peers) {
          if (pcs.has(id)) continue;
          const pc = new RTCPeerConnection(options);
          pcs.set(id, pc);
          camera!.getVideoTracks().forEach(track => pc.addTrack(track, camera!));
          pc.onicecandidate = e => {
            if (e.candidate) send(id, 'ice', e.candidate).catch(() => {});
          };
          pc.ontrack = e => {
            const v = document.createElement('video');
            v.playsInline = true;
            v.muted = true;
            v.srcObject = e.streams[0];
            v.play().then(() => {
              if (!dead && pcs.has(id)) {
                videos.set(id, v);
                sync();
              }
            }).catch(() => notify('A remote feed could not play.'));
          };
          pc.onconnectionstatechange = () => {
            if (pc.connectionState === 'failed') {
              videos.delete(id);
              sync();
              notify('Connection failed. Check the TURN service.');
            }
          };
          if (session!.id < id) {
            await pc.setLocalDescription(await pc.createOffer());
            await send(id, 'offer', pc.localDescription);
          }
        }
        for (const e of events) {
          const pc = pcs.get(e.from);
          if (!pc) continue;
          if (e.kind === 'shoot') {
            if (!latest.current.busy && e.body > now) latest.current.shoot(Date.now() + e.body - now);
            continue;
          }
          if (e.kind === 'ice') {
            if (pc.remoteDescription) await pc.addIceCandidate(e.body);else pending.set(e.from, [...(pending.get(e.from) || []), e.body]);
            continue;
          }
          await pc.setRemoteDescription(e.body);
          for (const ice of pending.get(e.from) || []) await pc.addIceCandidate(ice);
          pending.delete(e.from);
          if (e.kind === 'offer') {
            await pc.setLocalDescription(await pc.createAnswer());
            await send(e.from, 'answer', pc.localDescription);
          }
        }
        if (!dead) t = window.setTimeout(poll, 550);
      } catch (e) {
        if (!dead) {
          notify((e as Error).message);
          join(undefined);
        }
      }
    }
    void poll();
    return () => {
      dead = true;
      clearTimeout(t);
      for (const pc of pcs.values()) pc.close();
      for (const v of videos.values()) v.srcObject = null;
      remotes.current = [];
      count(0);
      api({
        ...session,
        kind: 'leave'
      }).catch(() => {});
    };
  }, [session, camera, remotes, notify]);
  if (!enabled) return <div className="room lockedRoom">
    <button type="button" className="smallBtn friendsLock" aria-label="Friends" aria-disabled="true" onClick={e=>e.currentTarget.focus()} aria-describedby="friends-note">
      <Users size={17}/> Friends <LockKeyhole size={14}/>
      <span role="tooltip" id="friends-note">Coming soon</span>
    </button>
  </div>;
  return <div className="room">{session ? <>
      <b>{num + 1} / 4 in room</b>
      <button className="smallBtn" onClick={() => navigator.clipboard.writeText(location.origin + '/booth?room=' + session.key).then(() => notify('Invite copied.')).catch(() => notify('Invite link: ' + location.origin + '/booth?room=' + session.key))}>Copy invite</button>
      <button className="smallBtn" disabled={!num || busy} onClick={async () => {
        try {
          await api({
            ...session,
            kind: 'shoot'
          });
          shoot(Date.now() + 4000);
        } catch {
          notify('Could not start countdown.');
        }
      }}>Group photo</button>
      <button className="link" onClick={() => join(undefined)}>Leave room</button>
    </> : <>
      <small>Joining shares live camera video with everyone in the room. Anyone there can save photos.</small>
      <button className="smallBtn" disabled={!camera || waiting} onClick={async () => {
        wait(true);
        try {
          join(await api({
            kind: invite ? 'join' : 'create',
            key: invite
          }));
        } catch (e) {
          notify((e as Error).message);
        } finally {
          wait(false);
        }
      }}>{invite ? 'Join room' : 'Create private room'}</button>
    </>}</div>;
}
