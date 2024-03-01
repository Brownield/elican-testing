import ReactDOM from 'react-dom/client'
import { App } from './app'

import { AutoUpdate } from './shared/ui'
import { AvailableStatus } from './shared/ui/organisms/AvailableStatus'

import './app/styles/normalize.css'
import './app/styles/font.css'
import './app/styles/vars.css'
import './app/styles/index.css'

const root = ReactDOM.createRoot(document.getElementById('root')!)

root.render(
  <AvailableStatus>
    <AutoUpdate>
      <App />
    </AutoUpdate>
  </AvailableStatus>
)