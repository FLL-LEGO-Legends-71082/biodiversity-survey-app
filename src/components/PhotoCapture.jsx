import { useEffect, useState } from 'react'

function PhotoCapture({ onPhotoChange }) {

  const [photo, setPhoto] = useState(null)

  const [preview, setPreview] = useState(null)

  function handlePhotoChange(event) {

    const file = event.target.files[0]

    if (!file) {
      return
    }

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file.')
      return
    }

    setPhoto(file)

    onPhotoChange(file)
  }

  useEffect(() => {

    if (!photo) {
      setPreview(null)
      return
    }

    const url = URL.createObjectURL(photo)

    setPreview(url)

    return () => {
      URL.revokeObjectURL(url)
    }

  }, [photo])

  function removePhoto() {

    setPhoto(null)

    onPhotoChange(null)
  }

  return (
    <div className="photo-capture">

      <h3>📷 Observation Photo</h3>

      <input
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handlePhotoChange}
      />

      {preview && (

        <div className="photo-preview">

          <img
            src={preview}
            alt="Observation preview"
          />

          <button
            type="button"
            onClick={removePhoto}
          >
            Remove Photo
          </button>

        </div>

      )}

    </div>
  )
}

export default PhotoCapture