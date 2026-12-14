# Termin4l shell integration for zsh (sourced by .zshenv before the first prompt).
#
# Ctrl+A selects the whole command line being typed, like select-all in a text field:
# typing replaces it, Backspace/Delete removes it, Ctrl+Shift+C copies it (the app is told
# what is selected through OSC 7740) and any other key just drops the selection.
# Full-screen programs (vim, tmux, nano...) still get Ctrl+A: this binding only exists in zsh.

autoload -Uz add-zle-hook-widget

# Tell Termin4l what is selected (empty: nothing), so Ctrl+Shift+C can copy it
_t4l_send_selection() {
    printf '\033]7740;selection;%s\007' "$(print -rn -- "$1" | base64 | tr -d '\n')" > /dev/tty
}

_t4l_end_selection() {
    REGION_ACTIVE=0
    zle -K "${_t4l_keymap:-main}"
    _t4l_send_selection ""
}

_t4l-select-all() {
    (( $#BUFFER )) || return 0
    MARK=0
    CURSOR=$#BUFFER
    REGION_ACTIVE=1
    [[ $KEYMAP != t4l-select ]] && _t4l_keymap=$KEYMAP
    zle -K t4l-select
    _t4l_send_selection "$BUFFER"
}

# A character key: drop the selected text, then feed the key back so its usual binding handles it
# (multibyte characters and plugins such as autosuggestions keep working)
_t4l-replace-selection() {
    zle kill-region
    _t4l_end_selection
    zle -U -- "$KEYS"
}

_t4l-delete-selection() {
    zle kill-region
    _t4l_end_selection
}

# Any other widget (arrows, Enter, completion...) ends the selection
_t4l-check-selection() {
    [[ $KEYMAP == t4l-select ]] || return 0
    [[ $LASTWIDGET == _t4l-* ]] && return 0
    _t4l_end_selection
}

zle -N _t4l-select-all
zle -N _t4l-replace-selection
zle -N _t4l-delete-selection
zle -N _t4l-check-selection
add-zle-hook-widget line-pre-redraw _t4l-check-selection

bindkey -M main '^A' _t4l-select-all
# While something is selected: a copy of the main keymap where editing keys replace the selection
bindkey -N t4l-select main
bindkey -M t4l-select -R ' '-'~' _t4l-replace-selection
bindkey -M t4l-select -R '\M-^@'-'\M-^?' _t4l-replace-selection
bindkey -M t4l-select '^?' _t4l-delete-selection
bindkey -M t4l-select '^H' _t4l-delete-selection
bindkey -M t4l-select '^[[3~' _t4l-delete-selection
