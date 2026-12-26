---
name: fal
description: "Make images, video, sound, voices and 3D with any of the 1,000+ AI models fal.ai hosts, on the owner's own fal key: find a model and its inputs free, read its price before spending, run it under the owner's spending cap, and get the files back. Use for any ask to generate or edit a picture, a video clip, audio, a voice or a 3D model, and for cheap concept pictures and clips to steer design work."
---

# fal: any AI model on one key

fal.ai hosts most of the well-known image, video, audio and 3D models (1,480 on 16 Nov 2026) behind one pay-as-you-go key. This skill is how an agent uses them: plain Markdown and two plain Python scripts, so it works with any AI that can run a command.

- `fal_find.py` finds models and reads their inputs. Free, no key, standard library only.
- `run_fal.py` reads prices, checks them against the owner's cap, runs the models and saves the files. It needs the key.
- `cap.txt` holds the owner's spending cap.

Run the scripts from this folder, or give their full path.

## Set it up (once)
The owner does steps 1 to 3. Give them the steps and the one command; never ask them to paste the key into the chat.

1. **Make a fal account** at https://fal.ai and add credit or a card under Billing. fal charges only for what's run.
2. **Make a key** at https://fal.ai/dashboard/keys ("Add key") and copy it.
3. **Put the key in the environment as `FAL_KEY`,** wherever the agent runs its commands:
   - **A Mac or Linux terminal** (asks for the key without showing it, and keeps it for new terminals):
     ```
     printf 'Paste your fal key: '; read -s k; echo; echo "export FAL_KEY='$k'" >> ~/.$(basename "$SHELL")rc; unset k
     ```
   - **Windows PowerShell:**
     ```
     [Environment]::SetEnvironmentVariable('FAL_KEY', (Read-Host 'Paste your fal key'), 'User')
     ```
     Then close and reopen the terminal and the AI app, so they see it.
   - **A cloud agent** (one that runs on someone else's machines): add `FAL_KEY` where that tool keeps its environment variables or secrets, in its settings, and let it reach `fal.ai`, `fal.run` and `fal.media`.
   - **GitHub Actions:** add `FAL_KEY` under the repository's Settings, Secrets and variables, Actions, and pass it to the step with `env: FAL_KEY: ${{ secrets.FAL_KEY }}`.
4. **Ask the owner for their spending cap** and write it in `cap.txt`: the most one job may spend without asking them. It ships as `0`, and nothing is sent until it's set.
5. **Check it,** spending nothing: `python3 run_fal.py --balance` shows what's left on the account if fal shares it, and a `--price` run (below) shows the key can read prices.

## The rules
- **The key stays in the environment.** Never print it, and never write it into a note, a file in the owner's notes, a commit or a message. If the owner pastes it into the chat, tell them to delete that key on fal's keys page and make a new one.
- **Money is the owner's.** Read the price before every batch. Under the cap in `cap.txt`, run it and say what it cost. Over the cap, or with a price that couldn't be read, send nothing: tell the owner the estimate and wait for their yes, then use `--cap` with the figure they agreed. Don't split a batch into small ones to stay under the cap.
- **Say what was spent** at the end of a job: the estimate the script printed, and that it's fal's price list times what was asked for, not the bill.
- **Prices change.** The ones below were read on 13 Nov 2026. `--price` reads today's.

## What it's good for
- **Concept stills and moodboards.** Per picture of about a megapixel: FLUX.1 schnell US$0.003, Z Image Turbo US$0.005, FLUX.2 klein US$0.006, Meta Muse Image US$0.01, FLUX.1 dev US$0.025, Flux 2 Pro US$0.03, Flux 3 US$0.05, Nano Banana 2 US$0.08.
- **Video from text or from a picture.** Per second: PixVerse V6 Max US$0.009, MiniMax H3 Max Turbo US$0.0175, Gemini Omni Flash 1.2 US$0.027, MiniMax H3 Max US$0.035, Kling 2.5 Turbo Pro US$0.07, Kling 3.0 Pro US$0.14, Kling 4.0 US$0.157. So a 5-second clip costs between about 5 and 80 cents.
- **Picture fixes:** background removal, upscaling, inpainting, editing by instruction, try-on, restoration.
- **Sound:** voices, music, sound effects, lip sync, speech to text.
- **3D:** a picture or a sentence to a model.
- **Reference points for design work:** a few cheap stills or 5-second clips of a look, a camera move or a mood, made before the build and shown to the owner to pick from.

## How
1. **Find a model,** free:
   ```
   python3 fal_find.py search "image to video" --category image-to-video
   ```
   The search matches keywords, not sentences. Turn the ask into a kind of job first: "make a short product video from this photo" is `"image to video"`. Categories include text-to-image, image-to-image, text-to-video, image-to-video, video-to-video, text-to-audio, text-to-speech, speech-to-text, image-to-3d and text-to-3d. `python3 fal_find.py count` lists every category and how many models each holds.
2. **Read its inputs:** `python3 fal_find.py schema <endpoint>` (or `docs <endpoint>` for fal's own page). Use the input names exactly as printed, or the run fails with a 422.
3. **Write the job file,** `jobs.json`, a list with one entry for each run:
   ```json
   [
     {"name": "look-1", "endpoint": "fal-ai/flux/schnell",
      "args": {"prompt": "...", "image_size": "square_hd"}, "units": 1.05},
     {"name": "hero-move", "endpoint": "pixverse/v6/max/image-to-video",
      "files": {"image_url": "in/hero.png"}, "args": {"prompt": "..."}, "units": 5}
   ]
   ```
   - `name` names the files that come back.
   - `args` are the model's inputs.
   - `files` are inputs that are local files: each is uploaded first and its link passed under that input's name.
   - `units` is how many of the price's units the run uses: seconds for most video, images, megapixels, or thousands of characters. Set it to what the run will really use, so the estimate is honest. It's 1 if left out.
4. **Read the price,** spending nothing: `python3 run_fal.py jobs.json out --price`. It prints each model's price, its unit and the batch's estimate. Check the unit against your `units`.
5. **Run it:** `python3 run_fal.py jobs.json out`. It prints the estimate again, sends nothing if it's over the cap or unpriced, sends every run at once, and saves each result as `out/<name>.<ext>` with `out/<name>.json` beside it (the request, the result and the request id). A picture takes seconds; a video can take minutes. The default wait is 24 minutes (`--wait`).
6. **If a run is still going when the wait ends,** it isn't lost: `python3 run_fal.py jobs.json out --fetch` collects it later without paying again.
7. **Show the owner what came back,** say which model made each file and what the batch cost, and keep what's worth keeping where their other files live.

## Getting good results cheaply
- **Make several cheap ones, not one dear one.** Four clips on a cheap model cost less than one on the dearest. Vary one thing in each (the camera, the light, the pace), show them side by side, and let the owner pick.
- **Image to video keeps a look steady.** Make the still first, which is cheap and quick to try again, then animate the pick.
- **Price a model you haven't used before** with `--price` before planning a batch around it: some are priced per token or per "unit", where the estimate is rougher. Start those with one run.
- **Model names and ids change.** If an endpoint from this note isn't found, search for it.

## When something goes wrong
| What you see | What it means |
|---|---|
| `FAL_KEY is not set` | The key isn't in this environment. Step 3 of the set-up, then restart the terminal or the app |
| `Not sent: no spending cap is set` | `cap.txt` still holds 0. Ask the owner for their cap |
| `Not sent: over the cap or unpriced` | Tell the owner the estimate; run again with `--cap` at the figure they agree |
| A 401 or 403 from fal | The key is wrong, was deleted, or the account has no credit |
| A 422 | An input's name or value is wrong: read `schema` again |
| `prices not read` | fal was busy (it retries) or the key can't read prices; send nothing until a price is read |

---
Made by [AnIdeaLab](https://anidealab.com), from the fal skill its own agents use. More free skills: https://anidealab.com/skills
