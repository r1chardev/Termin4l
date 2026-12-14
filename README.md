<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="media/wordmark-dark.svg">
    <img alt="Termin4l" width="500" src="media/wordmark-light.svg">
  </picture>
</p>

# Termin4l

Termin4l is a fullscreen, cross-platform terminal emulator and system monitor that looks and feels like a sci-fi computer interface. It is a maintained continuation of the archived <a href="https://github.com/GitSquared/edex-ui">eDEX-UI</a> project, building on the work of <a href="https://github.com/andreas-hartmann/xdex-ui">xDEX-UI</a>.

---

<a href="https://youtu.be/BGeY1rK19zA">
  <img align="right" width="400" alt="Demo on YouTube" src="media/youtube-demo-teaser.gif">
</a>

Heavily inspired from the [TRON Legacy movie effects](https://web.archive.org/web/20170511000410/http://jtnimoy.com/blogs/projects/14881671) (especially the [Board Room sequence](https://gmunk.com/TRON-Board-Room)), the eDEX-UI project was originally meant to be *"[DEX-UI](https://github.com/seenaburns/dex-ui) with less « art » and more « distributable software »"*. Termin4l is an effort to continue that project.

While keeping a futuristic look and feel, it strives to maintain a certain level of functionality and to be usable in real-life scenarios, with the larger goal of bringing science-fiction UXs to the mainstream.

<br>

It might or might not be a joke taken too seriously.


---

<p align="center">
  <em>Jump to: <br><a href="#features">Features</a> — <a href="#screenshots">Screenshots</a> — <a href="#qa">Questions & Answers</a> — <strong><a href="#how-do-i-get-it">Download</a></strong> — <a href="#featured-in">Featured In</a> — <a href="#useful-commands-for-the-nerds">Contributor Instructions</a> — <a href="#credits">Credits</a></em>
</p>

## Features
- Fully featured terminal emulator with tabs, colors, mouse events, and support for `curses` and `curses`-like applications.
- Real-time system (CPU, RAM, swap, processes) and network (GeoIP, active connections, transfer rates) monitoring.
- Full support for touch-enabled displays, including an on-screen keyboard.
- Directory viewer that follows the CWD (current working directory) of the terminal.
- Advanced customization using themes, on-screen keyboard layouts, CSS injections. See the [wiki](https://github.com/GitSquared/edex-ui/wiki) for more info.
- Optional sound effects made by a talented sound designer for maximum hollywood hacking vibe, with per-group volumes you can change from the shell with the [`t4l` command](#the-t4l-command).

## Screenshots
![Default screenshot](media/screenshot_default.png)

_[neofetch](https://github.com/dylanaraps/neofetch) on eDEX-UI 2.2 with the default "tron" theme & QWERTY keyboard_

![Blade screenshot](media/screenshot_blade.png)

_Checking out available themes in [Termin4l's config dir](https://github.com/GitSquared/edex-ui/wiki/userData) with [`ranger`](https://github.com/ranger/ranger) on eDEX-UI 2.2 with the "blade" theme_

![Disrupted screenshot](media/screenshot_disrupted.png)

_[cmatrix](https://github.com/abishekvashok/cmatrix) on eDEX-UI 2.2 with the experimental "tron-disrupted" theme, and the user-contributed DVORAK keyboard_

![Horizon screenshot](media/screenshot_horizon.png)

_Editing eDEX-UI source code with `nvim` on eDEX-UI 2.2 with the custom [`horizon-full`](https://github.com/GitSquared/horizon-edex-theme) theme_

## Q&A
#### How do I get it?
Go to the [Releases](https://github.com/r1chardev/Termin4l/releases) tab, or build it from source (see below).

Public release binaries are unsigned ([why](https://gaby.dev/posts/code-signing)). On Linux, you will need to `chmod +x` the AppImage file in order to run it.
#### I have a problem!
Search through the [Issues](https://github.com/r1chardev/Termin4l/issues) to see if yours has already been reported. If you're confident it hasn't been reported yet, feel free to open up a new one. If you see your issue and it's been closed, it probably means that the fix for it will ship in the next version, and you'll have to wait a bit.
#### Can you disable the keyboard/the filesystem display?
You can't disable them (yet) but you can hide them. See the `tron-notype` theme.
#### Why is the file browser saying that "Tracking Failed"? (Windows only)
On Linux and macOS, Termin4l tracks where you're going in your terminal tab to display the content of the current folder on-screen.
Sadly, this is technically impossible to do on Windows right now, so the file browser reverts back to a "detached" mode. You can still use it to browse files & directories and click on files to input their path in the terminal.

<img width="220" src="https://78.media.tumblr.com/35d4ef4447e0112f776b629bffd99188/tumblr_mk4gf8zvyC1s567uwo1_500.gif" />


## Featured in...
- [Linux Uprising Blog](https://www.linuxuprising.com/2018/11/edex-ui-fully-functioning-sci-fi.html)
- [My post on r/unixporn](https://www.reddit.com/r/unixporn/comments/9ysbx7/oc_a_little_project_that_ive_been_working_on/)
- [Korben article (in french)](https://korben.info/une-interface-futuriste-pour-vos-ecrans-tactiles.html)
- [Hacker News](https://news.ycombinator.com/item?id=18509828)
- [This tweet that made me smile](https://twitter.com/mikemaccana/status/1065615451940667396)
- [BoingBoing article](https://boingboing.net/2018/11/23/simulacrum-sf.html) - Apparently i'm a "French hacker"
- [OReilly 4 short links](https://www.oreilly.com/ideas/four-short-links-23-november-2018)
- [Hackaday](https://hackaday.com/2018/11/23/look-like-a-movie-hacker/)
- [Developpez.com (another french link)](https://www.developpez.com/actu/234808/Une-application-de-bureau-ressemble-a-une-interface-d-ordinateur-de-science-fiction-inspiree-des-effets-du-film-TRON-Legacy/)
- [GitHub Blog's Release Radar November 2018](https://blog.github.com/2018-12-21-release-radar-november-2018/)
- [opensource.com Productive Tools for 2019](https://opensource.com/article/19/1/productivity-tool-edex-ui)
- [O'Reilly 4 short links (again)](https://www.oreilly.com/radar/four-short-links-7-july-2020/)
- [LinuxLinks](https://www.linuxlinks.com/linux-candy-edex-ui-sci-fi-computer-terminal-emulator-system-monitor/)
- [Linux For Everyone (Youtube)](https://www.youtube.com/watch?v=gbzqCAjm--g)
- [BestOfJS Rising Stars 2020](https://risingstars.js.org/2020/en#edex-ui)
- [The Geek Freaks (Youtube/German)](https://youtu.be/TSjMIeLG0Sk)
- [JSNation Open Source Awards 2021](https://osawards.com/javascript/#nominees) (Nominee - Fun Side Project of the Year)

## Configuration

After launching Termin4l for the first time, default configuration files will be created in `$HOME/.config/Termin4l/`.

`settings.json`: General settings.
`shortcuts.json`: Keyboard shortcuts.

When reporting an issue, please test to see if it also occurs after deleting this directory to have it recreated with default settings (create a backup first).

### Select all with Ctrl+A

Ctrl+A selects everything in the app's text fields. In zsh it selects the command line you are typing: type to replace it, press Backspace or Delete to remove it, or Ctrl+Shift+C to copy it. Full-screen programs such as vim, nano or tmux still receive Ctrl+A as usual. Termin4l loads this through a small zsh integration (`ZDOTDIR`), which still runs your own `.zshenv`, `.zprofile`, `.zshrc` and `.zlogin`.

### Command highlighting

If you use [zsh-syntax-highlighting](https://github.com/zsh-users/zsh-syntax-highlighting), Termin4l adapts its styles to the theme: valid commands show in bold and unknown commands in the theme's alert red. Styles you have customized yourself are left alone.

### The `t4l` command

Shells started by Termin4l (Linux and macOS) have a `t4l` command to control the app from the terminal. For now it handles the sound effects:

```
t4l volume                  # show the current volumes
t4l volume 40               # overall volume, 0-100
t4l volume keys 0           # typing and Enter sounds
t4l volume output 20        # sound of terminal output
t4l volume ui 50            # every other interface sound
t4l mute / t4l unmute       # silence or restore all sound effects
```

Changes apply at once to every open Termin4l window and are saved in `settings.json` (`audioVolume`, `audioVolumeKeys`, `audioVolumeOutput`, `audioVolumeUI`, `audioMuted`).

## Useful commands for the nerds

**IMPORTANT NOTE:** the following instructions are meant for running Termin4l from the latest unoptimized, unreleased, development version. If you'd like to get stable software instead, refer to [these](#how-do-i-get-it) instructions. As of today, only Linux is officially tested and supported.

#### Starting from source:
on *nix systems (You'll need the Xcode command line tools on macOS):
- clone the repository
- `npm run install-linux`
- `npm run start`

on Windows:
- start cmd or powershell **as administrator**
- clone the repository
- `npm run install-windows`
- `npm run start`

#### Building
Note: Due to native modules, you can only build targets for the host OS you are using.

- `npm install` (NOT `install-linux` or `install-windows`)
- `npm run build-linux` or `build-windows` or `build-darwin`

The script will minify the source code, recompile native dependencies and create distributable assets in the `dist` folder.

#### Getting the bleeding edge
If you're interested in running the latest in-development version but don't want to compile source code yourself, you can can get pre-built nightly binaries on [GitHub Actions](https://github.com/r1chardev/Termin4l/actions): click the latest commits, and download the artifacts bundle for your OS.

## Credits
Termin4l is maintained by [r1chardev](https://github.com/r1chardev).

eDEX-UI's original source code was primarily written by [Squared](https://github.com/GitSquared). The modernization work this project builds on (Electron upgrades, security and stability fixes) was done by [andreas-hartmann](https://github.com/andreas-hartmann) in [Termin4l](https://github.com/andreas-hartmann/xdex-ui), with the xterm.js 5 migration approach from [theelderemo](https://github.com/theelderemo/eDEX-UI-security-patched).

[PixelyIon](https://github.com/PixelyIon) helped getting started with Windows compatibility and offered some precious advice for the original project.

[IceWolf](https://soundcloud.com/iamicewolf) composed the sound effects on v2.1.x+ of the original project. He makes really cool stuff, check out his music!

## Thanks
Of course, eDEX-UI and Termin4l would never have existed without the amazing work of [Seena](https://github.com/seenaburns) on [r/unixporn](https://reddit.com/r/unixporn).

This project uses a bunch of open-source libraries, frameworks and tools, see [the full dependency graph](https://github.com/r1chardev/Termin4l/network/dependencies).

I want to namely thank the developers behind [xterm.js](https://github.com/xtermjs/xterm.js), [systeminformation](https://github.com/sebhildebrandt/systeminformation) and [SmoothieCharts](https://github.com/joewalnes/smoothie).

Huge thanks to [Rob "Arscan" Scanlon](https://github.com/arscan) for making the fantastic [ENCOM Globe](https://github.com/arscan/encom-globe), also inspired by the TRON: Legacy movie, and distributing it freely. His work really puts the icing on the cake.

## Licensing

Licensed under the [GPLv3.0](https://github.com/r1chardev/Termin4l/blob/master/LICENSE).
