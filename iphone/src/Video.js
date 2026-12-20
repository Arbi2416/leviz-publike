// Videoja e AB-së te iPhone-i: luan pjesën fillimi–fundi në përsëritje (si `VideoLoop` i PC-së).
// Skedari lexohet në vend nga Files › Lëviz › Videot; `uriEVideos` e jep nga lista e skanuar.
import { useEffect } from 'react';
import { View } from 'react-native';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useEvent } from 'expo';
import { uriEVideos } from './videotEIphone';

export default function VideoLoop({ v, luan = true, style, kontrolle = false, ngaKoha }) {
  const uri = uriEVideos(v.uuid);
  const fillimi = v.fillimi || 0;
  const fundi = v.fundi || 0;
  const player = useVideoPlayer(uri ? { uri } : null, (p) => {
    p.muted = v.paZe !== false;
    p.playbackRate = v.shpejtesia || 1;
    p.timeUpdateEventInterval = 0.1;
    // Videoja s'e ndal kurrë muzikën e AB-së (Muzika, Spotify): përzihet, si bip-et.
    p.audioMixingMode = 'mixWithOthers';
    p.currentTime = fillimi;
  });
  const koha = useEvent(player, 'timeUpdate', { currentTime: fillimi });

  useEffect(() => { player.muted = v.paZe !== false; player.playbackRate = v.shpejtesia || 1; }, [player, v.paZe, v.shpejtesia]);
  useEffect(() => {
    if (player.currentTime < fillimi || (fundi > fillimi && player.currentTime > fundi)) player.currentTime = fillimi;
  }, [player, fillimi, fundi]);
  useEffect(() => { if (luan) player.play(); else player.pause(); }, [player, luan]);
  useEffect(() => {
    const t = koha?.currentTime ?? 0;
    ngaKoha?.(t, player.duration || 0);
    if (fundi > fillimi && t >= fundi - 0.05) {
      if (v.perserit !== false) player.currentTime = fillimi;
      else player.pause();
    }
  }, [koha?.currentTime]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!uri) return <View style={[{ backgroundColor: '#0d1014' }, style]} />;
  return (
    <VideoView player={player} nativeControls={kontrolle} contentFit="contain" allowsPictureInPicture={false}
      style={[{ backgroundColor: '#0d1014' }, v.pasqyre && { transform: [{ scaleX: -1 }] }, style]} />
  );
}
