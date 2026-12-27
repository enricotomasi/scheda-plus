import {type Artwork, artworkById} from "./artwork.ts";
export function ArtworkCredit({art}: {art: Artwork}) {
  return (
    <span className="art-credit">
      {art.author} · <a href={art.sourceUrl} target="_blank" rel="noreferrer">{art.sourceLabel}</a> ·{" "}
      <a href={art.licenseUrl} target="_blank" rel="noreferrer">{art.license}</a>
      {art.author === "Scheda Plus" ? " · schema originale" : " · adattata per stampa"}
      {art.src === "/shrug-v1.svg" ? " · invariata" : ""}
      {" · "}<a href="/artwork/credits.html" target="_blank" rel="noreferrer">Crediti</a>
    </span>
  );
}
export function ExerciseArtwork({id, name}: {id: string; name: string}) {
  const art=artworkById(id);
  if (!art) return null;
  return (<figure className="exercise-illustration">
    <img src={art.src} alt={"Illustrazione: "+name} width="190" height="90"/>
    <figcaption><ArtworkCredit art={art}/></figcaption>
  </figure>);
}
