import { Tag } from 'bbcode-to-react'
import { Emoji as EmojiComponent } from 'shared/ui'

class Emoji extends Tag {
  toReact() {
    return (
      <EmojiComponent id={this.params.backPos} emoji={this.getComponents()} />
    )
  }
}

export { Emoji }