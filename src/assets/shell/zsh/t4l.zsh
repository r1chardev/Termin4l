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

# Syntax highlighting in the design system's terms, when zsh-syntax-highlighting is loaded.
# The terminal palette is tinted to the theme colour, so the plugin's green and red come out as dull
# greys and valid commands looked darker than plain text. Valid commands become bold in the theme
# colour; unknown ones take the theme's alert red (T4L_COLOR_ALERT). Styles the user changed are kept:
# only those still at the plugin's default are replaced.
if (( ${+ZSH_HIGHLIGHT_STYLES} )); then
    _t4l_style() {
        local key=$1 default=$2 style=$3
        [[ ${ZSH_HIGHLIGHT_STYLES[$key]-$default} == $default ]] && ZSH_HIGHLIGHT_STYLES[$key]=$style
    }
    for _t4l_key in command builtin function alias hashed-command; do
        _t4l_style $_t4l_key 'fg=green' 'bold'
    done
    for _t4l_key in precommand suffix-alias autodirectory; do
        _t4l_style $_t4l_key 'fg=green,underline' 'bold,underline'
    done
    _t4l_style global-alias 'fg=cyan' 'bold'
    _t4l_style reserved-word 'fg=yellow' 'bold'
    [[ $T4L_COLOR_ALERT =~ '^#[0-9a-fA-F]{6}$' ]] && _t4l_style unknown-token 'fg=red,bold' "fg=$T4L_COLOR_ALERT"
    unset _t4l_key
    unfunction _t4l_style
fi
