# Kitani for SillyTavern

Adds **Kitani** to SillyTavern's Chat Completion sources.

[Kitani](https://kitani.ai) is an OpenAI-compatible API for open-weight models, served on a Bittensor subnet. It includes GLM, Qwen, DeepSeek and Gemma models plus roleplay fine-tunes and uncensored variants.

## Requirements

- SillyTavern 1.20.0 or newer. Until that release is out, use the `staging` branch.
- A Kitani account and API key: <https://kitani.ai/dashboard/api-keys>

## Install

1. In SillyTavern, open **Extensions > Install extension**.
2. Paste `https://github.com/kitani-inc/SillyTavern-Kitani` and confirm.

## Connect

1. Open **API Connections** and set **API** to **Chat Completion**.
2. Under **Chat Completion Source**, pick **Kitani** in the **Custom Providers** group.
3. Enter your Kitani API key, or pick one you saved before.
4. Click **Connect**, then choose a model.

## Good to know

- The model list comes from <https://api.kitani.ai/v1/models>. Browse it with descriptions and prices at <https://kitani.ai/models>.
- `kitani/morgana-v1.2` in the list is an image model. It does not work as a chat model.
- Without this extension you can still connect through **Custom (OpenAI-compatible)** with the endpoint `https://api.kitani.ai/v1`. This extension fills that in for you.
- If you remove the extension, the saved connection keeps working.

## Support

- Documentation: <https://kitani.ai/docs>
- Help with this extension: <https://github.com/kitani-inc/SillyTavern-Kitani/issues>
- Problems with SillyTavern itself belong in the [SillyTavern issue tracker](https://github.com/SillyTavern/SillyTavern/issues).

## License

AGPL-3.0. This extension is based on the [SillyTavern provider extension example](https://github.com/SillyTavern/Extension-ProviderExample), which is AGPL-3.0.
