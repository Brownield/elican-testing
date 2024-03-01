import { Tag } from 'bbcode-to-react'

import s from './Strike.module.css'

class Strike extends Tag {
  toReact() {
    return <strike className={s.strike}>{this.getComponents()}</strike>
  }
}

export { Strike }