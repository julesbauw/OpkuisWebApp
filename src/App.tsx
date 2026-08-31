import { Navigate, Route, Routes } from 'react-router-dom'
import { HomeScreen } from './screens/HomeScreen'
import { ManageScreen } from './screens/ManageScreen'
import { ScheduleSetupScreen } from './screens/ScheduleSetupScreen'
import { ScheduleResultScreen } from './screens/ScheduleResultScreen'

export function App() {
  return (
    <Routes>
      <Route path="/" element={<HomeScreen />} />
      <Route path="/household/:hid" element={<ManageScreen />} />
      <Route path="/household/:hid/schema" element={<ScheduleSetupScreen />} />
      <Route path="/household/:hid/schema/resultaat" element={<ScheduleResultScreen />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
