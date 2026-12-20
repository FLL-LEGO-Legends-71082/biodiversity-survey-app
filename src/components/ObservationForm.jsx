import { useState } from 'react'
import PhotoCapture from './PhotoCapture'

function ObservationForm({ onAddObservation }) {

  const [species, setSpecies] = useState("")

  const [scientificName, setScientificName] = useState("")

  const [location, setLocation] = useState("")

  const [category, setCategory] = useState("")

  const [photo, setPhoto] = useState(null)

  function handleSubmit(event) {

    event.preventDefault()

    if (!species.trim()) {
      return
    }

    const observation = {

      id: Date.now(),

      species,

      scientificName,

      location,

      category,

      date: new Date().toLocaleDateString(),
      
      photo

    }

    onAddObservation(observation)

    setSpecies("")
    setScientificName("")
    setLocation("")
    setCategory("")
    setPhoto(null)
  }

  return (
    <form
      className="observation-form"
      onSubmit={handleSubmit}
    >

      <h2>Add Observation</h2>

      <div className="form-group">

        <label>Species</label>

        <input
          value={species}
          onChange={(event) =>
            setSpecies(event.target.value)
          }
          placeholder="Example: Monarch Butterfly"
        />

      </div>

      <div className="form-group">

        <label>Scientific Name</label>

        <input
          value={scientificName}
          onChange={(event) =>
            setScientificName(event.target.value)
          }
          placeholder="Example: Danaus plexippus"
        />

      </div>

      <div className="form-group">

        <label>Location</label>

        <input
          value={location}
          onChange={(event) =>
            setLocation(event.target.value)
          }
          placeholder="Survey location"
        />

      </div>

      <div className='form-group'>
        <PhotoCapture onPhotoChange={setPhoto} />
      </div>
      
      <div className="form-group">

        <label>Category</label>

        <select
          value={category}
          onChange={(event) =>
            setCategory(event.target.value)
          }
        >

          <option value="">
            Select category
          </option>

          <option value="Bird">
            Bird
          </option>

          <option value="Mammal">
            Mammal
          </option>

          <option value="Insect">
            Insect
          </option>

          <option value="Plant">
            Plant
          </option>

          <option value="Reptile">
            Reptile
          </option>

          <option value="Amphibian">
            Amphibian
          </option>

        </select>

      </div>

      <button
        className="primary-button"
        type="submit"
      >
        + Add Observation
      </button>

    </form>
  )
}

export default ObservationForm