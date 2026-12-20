// Videoja e AB-së, e lexuar në vend (leviz-video://v/<uuid>), që luan pjesën fillimi–fundi në përsëritje.
import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

export const urlEVideos = (uuid) => `leviz-video://v/${uuid}`;

const VideoLoop = forwardRef(function VideoLoop({ v, luan = true, style, className, kontrolle = false, ngaKoha, ngaMeta }, jashte) {
  const ref = useRef(null);
  useImperativeHandle(jashte, () => ref.current, []);
  const fillimi = v.fillimi || 0;
  const fundi = v.fundi || 0;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.playbackRate = v.shpejtesia || 1;
    el.muted = v.paZe !== false;
  }, [v.shpejtesia, v.paZe]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (el.readyState >= 1 && (el.currentTime < fillimi || (fundi > fillimi && el.currentTime > fundi))) el.currentTime = fillimi;
  }, [fillimi, fundi]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (luan) el.play().catch(() => {}); else el.pause();
  }, [luan]);

  return (
    <video
      ref={ref}
      className={className}
      src={urlEVideos(v.uuid)}
      controls={kontrolle}
      playsInline
      preload="metadata"
      muted={v.paZe !== false}
      style={{ objectFit: 'contain', background: '#0d1014', transform: v.pasqyre ? 'scaleX(-1)' : undefined, ...style }}
      onLoadedMetadata={(e) => {
        const el = e.currentTarget;
        // WebM-të e regjistruara nga ekrani shpesh s'e kanë kohëzgjatjen: një kërcim në fund e zbulon.
        if (el.duration === Infinity) {
          const gjeje = () => { if (Number.isFinite(el.duration)) { el.removeEventListener('durationchange', gjeje); ngaMeta?.(el.duration); el.currentTime = fillimi; } };
          el.addEventListener('durationchange', gjeje);
          el.currentTime = 1e7;
          return;
        }
        el.currentTime = fillimi;
        el.playbackRate = v.shpejtesia || 1;
        ngaMeta?.(el.duration);
        if (luan) el.play().catch(() => {});
      }}
      onTimeUpdate={(e) => {
        const el = e.currentTarget;
        ngaKoha?.(el.currentTime);
        if (fundi > fillimi && el.currentTime >= fundi) {
          if (v.perserit !== false) el.currentTime = fillimi; else el.pause();
        }
      }}
    />
  );
});

export default VideoLoop;
