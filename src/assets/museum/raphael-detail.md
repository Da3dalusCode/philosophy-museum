# Raphael study photograph

[Raphael, *The School of Athens*, 1509–1511](https://www.museivaticani.va/content/museivaticani/en/collezioni/musei/stanze-di-raffaello/stanza-della-segnatura/scuola-di-atene.html). Photograph by Wilfredor, [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:The_School_of_Athens_by_Raffaello_Sanzio_da_Urbino,_Vatican.jpg), [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).

The source is the [original JPEG](https://upload.wikimedia.org/wikipedia/commons/a/a4/The_School_of_Athens_by_Raffaello_Sanzio_da_Urbino%2C_Vatican.jpg) listed for `greek-philosophy-reception-interpretive` in the Mediterranean asset manifest. Its dimensions are 19,376 × 13,171. SHA-256 `25aee2a1110ead9d231ab64893fb452b7480a1997c439a67b1bdc235995b9ad6`.

The guided view uses the centre tile of that same photograph, registered to the rectangle from (424, 368) to (872, 784) on the 1280 × 870 version. This preserves the original plaque, ordinary scene image, reader image, lighting and position. The detail texture is optional and local. Playback never requests Wikimedia.

To reproduce the resampling from the studio directory, with the original in the adjacent art folder, use FFmpeg.

```powershell
ffmpeg.exe -nostdin -n -threads 1 -filter_threads 1 -i ../art/athens.jpg -vf "crop=6782:6298:6418:5571,scale=2016:1872:flags=lanczos+accurate_rnd:in_range=full:out_range=tv,format=yuv420p" -frames:v 1 -c:v libwebp -quality 88 -compression_level 5 -threads 1 src/assets/museum/raphael-detail.webp
```

Run `node scripts/validateRaphaelDetail.mjs` in the studio. Inspect the actual museum at the perspective, hands, book and steps cues to check texture quality, occlusion and timing.
