const MP3_PATH =
  "d:\\archivos de programas\\kOh5UdeZSea3BrXsNmYo_claudecode-finished.mp3"

export const SoundNotification = async ({
  client,
  $,
}: {
  client: {
    app: {
      log: (payload: {
        body: { service: string; level: string; message: string }
      }) => Promise<unknown>
    }
  }
  $: (strings: TemplateStringsArray, ...values: unknown[]) => Promise<unknown>
}) => {
  await client.app.log({
    body: {
      service: "sound-notification",
      level: "info",
      message: "Plugin loaded and waiting for events",
    },
  })

  const play = async () => {
    try {
      await client.app.log({
        body: {
          service: "sound-notification",
          level: "info",
          message: "Playing notification sound",
        },
      })

      const script = `
        $wmp = New-Object -ComObject WMPlayer.OCX.7
        $wmp.URL = '${MP3_PATH.replace(/'/g, "''")}'
        $wmp.settings.volume = 80
        $wmp.controls.play()
        Start-Sleep -Seconds 4
        $wmp.close()
      `.trim()

      await $`powershell.exe -NoProfile -Command ${script}`
    } catch (error) {
      await client.app.log({
        body: {
          service: "sound-notification",
          level: "error",
          message: `Failed to play sound: ${String(error)}`,
        },
      })
    }
  }

  return {
    event: async ({ event }: { event: { type: string } }) => {
      await client.app.log({
        body: {
          service: "sound-notification",
          level: "info",
          message: `Event received: ${event.type}`,
        },
      })

      if (event.type === "session.idle" || event.type === "session.created") {
        await play()
      }
    },
  }
}
