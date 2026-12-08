const parcelEvents = require('../events/parcelEvents')

// Runs in the background every time a parcel is booked. The customer does not wait for it.
parcelEvents.on('parcel-booked', async (data) => {
  // try/catch is important: this function is async, so an error would become an
  // unhandled promise rejection, and that can crash the whole server.
  try {
    console.log(`[NOTIFY] start ${new Date().toISOString()} trackingId=${data.trackingId} to=${data.email}`)

    // pretend to send an SMS: it takes 2 seconds
    await new Promise((resolve) => setTimeout(resolve, 2000))

    console.log(`[NOTIFY] done ${new Date().toISOString()} trackingId=${data.trackingId}`)
  } catch (error) {
    console.log(`[NOTIFY] error ${new Date().toISOString()} trackingId=${data.trackingId} message=${error.message}`)
  }
})

// Safety net: if any code ever emits an 'error' event and nobody listens, Node throws and the
// server stops. With this line the error is only logged.
parcelEvents.on('error', (error) => {
  console.log(`[EVENTS] error ${error.message}`)
})
