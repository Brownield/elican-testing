import { useEvent } from 'effector-react'
import { fetchServer, reset } from 'features/server/store'
import { useEffect } from 'react'
import { Outlet, useParams } from 'react-router-dom'

export const ServerTemplate = () => {
	const { server } = useParams()

	const fetchServerEvent = useEvent(fetchServer)
	const resetState = useEvent(reset)

	useEffect(() => {
		fetchServerEvent(server)
		return () => resetState()
	}, [server])

	return <Outlet />
}
