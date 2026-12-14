class AudioManager {
    constructor() {
        const path = require("path");
        const {Howl, Howler} = require("howler");
        this._Howler = Howler;

        // Every sound belongs to a group whose volume can be set apart (t4l volume <group> <0-100>):
        // keys = typing feedback, output = terminal output, ui = everything else.
        // base is the sound's own level before the group and overall volumes apply.
        const sounds = {
            stdout:  {group: "output", base: 0.4, feedback: true},
            stdin:   {group: "keys", base: 0.4, feedback: true},
            folder:  {group: "ui", base: 1, feedback: true},
            granted: {group: "keys", base: 1, feedback: true},
            keyboard: {group: "ui", base: 1},
            theme:   {group: "ui", base: 1},
            expand:  {group: "ui", base: 1},
            panels:  {group: "ui", base: 1},
            scan:    {group: "ui", base: 1},
            denied:  {group: "ui", base: 1},
            info:    {group: "ui", base: 1},
            alarm:   {group: "ui", base: 1},
            error:   {group: "ui", base: 1}
        };
        this._sounds = {};

        if (window.settings.audio === true) {
            Object.keys(sounds).forEach(name => {
                if (sounds[name].feedback && window.settings.disableFeedbackAudio !== false) return;
                this[name] = new Howl({
                    src: [path.join(__dirname, "assets", "audio", name + ".wav")],
                    volume: sounds[name].base
                });
                this._sounds[name] = sounds[name];
            });
        }
        this.applyVolumes(window.settings);

        // Return a proxy to avoid errors if sounds aren't loaded
        return new Proxy(this, {
            get: (target, sound) => {
                if (sound in target) {
                    return target[sound];
                } else {
                    return {
                        play: () => {return true;}
                    }
                }
            }
        });
    }

    // Apply the volume settings (audioVolume, audioVolumeKeys/Output/UI, audioMuted) to the loaded sounds
    applyVolumes(settings) {
        const level = v => {
            v = Number(v);
            return (isNaN(v) || v < 0) ? 1 : Math.min(v, 1);
        };
        const groups = {
            keys: level(settings.audioVolumeKeys),
            output: level(settings.audioVolumeOutput),
            ui: level(settings.audioVolumeUI)
        };
        Object.keys(this._sounds).forEach(name => {
            this[name].volume(this._sounds[name].base * groups[this._sounds[name].group]);
        });
        const overall = (settings.audio === true && settings.audioMuted !== true) ? level(settings.audioVolume) : 0;
        this._Howler.volume(overall);
    }
}

module.exports = {
    AudioManager
};
