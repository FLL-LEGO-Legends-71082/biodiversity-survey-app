
import { useState, useEffect } from 'react'

function ObservationCard({ observation }) {

  // NEW: Store the temporary image URL
  const [photoUrl, setPhotoUrl] = useState(null)

  // NEW: Convert the photo File into an image URL
  useEffect(() => {

    if (!observation.photo) {
      setPhotoUrl(null)
      return
    }

    const url = URL.createObjectURL(observation.photo)

    setPhotoUrl(url)

    // Release the temporary URL when no longer needed
    return () => {
      URL.revokeObjectURL(url)
    }

  }, [observation.photo])

  return (
    <article className="observation-card">

      {/* NEW: Display the photograph */}
      {photoUrl && (
        <img
          src={photoUrl}
          alt={observation.species}
          className="observation-photo"
        />
      )}

      <div className="card-header">

        <h3>
          {observation.species}
        </h3>

        <span className="category">
          {observation.category}
        </span>

      </div>

      {observation.scientificName && (
        <p className="scientific-name">
          {observation.scientificName}
        </p>
      )}

      <p>
        📍 {observation.location}
      </p>

      <p>
        📅 {observation.date}
      </p>

    </article>
  )
}

export default ObservationCard