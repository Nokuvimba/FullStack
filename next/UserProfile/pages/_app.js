import '../styles/globals.css'
import { GlobalContextProvider } from './store/globalContext'

function MyApp({ Component, pageProps }) {
  return (
    <GlobalContextProvider>
      <Component {...pageProps} />
    </GlobalContextProvider>
  );
}

export default MyApp
