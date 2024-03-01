import { Tag } from 'bbcode-to-react'

import s from './Bold.module.css'

class Bold extends Tag {
  toReact() {
    return <b className={s.bold}>{this.getComponents()}</b>
  }
}

export { Bold }