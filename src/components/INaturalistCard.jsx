function INaturalistCard({ observation }) {

  const commonName =
    observation.taxon?.preferred_common_name ||
    observation.species_guess ||
    "Unknown Species"

  const scientificName =
    observation.taxon?.name || "Unknown"

  const photo =
    observation.photos?.[0]?.url?.replace(
      "/square.",
      "/medium."
    )

  const location =
    observation.place_guess || "Unknown location"

  const date =
    observation.observed_on || "Unknown date"

  return (
    <div className="observation-card">

      {photo && (
        <img
          className="observation-image"
          src={photo}
          alt={commonName}
        />
      )}

      <div className="card-content">

        <h2>{commonName}</h2>

        <p>
          <i>{scientificName}</i>
        </p>

        <p>📍 {location}</p>

        <p>📅 {date}</p>

        <p>
          Observer: {observation.user?.login || "Unknown"}
        </p>

        <a
          href={`https://www.inaturalist.org/observations/${observation.id}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          View on iNaturalist
        </a>

      </div>

    </div>
  )
}

export default INaturalistCard