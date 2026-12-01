import Cookies from 'js-cookie'
import '../App.css'
import { useState } from 'react'
import { apiFetch } from '../apiFetch'

interface props {
  onSuccess: () => void,
  language: string | undefined,
  setLanguage: (lang:string) => void
}

export const ApiKeyForm = ({ onSuccess, language, setLanguage }: props) => {
  const [apiKeyInput, setApiKeyInput] = useState<string>('')
  const handleSaveKey = (apiKey: string) => {
    Cookies.set('x-api-key', apiKey, {
      expires: 30, // Expires in 7 days
      secure: false, // Only send over HTTPS (use false for localhost http)
      sameSite: 'strict', // Prevents the cookie from being sent in cross-site requests
      path: '/', // Available across the entire site
    })
  }

  const handleLanguageChange = (lang: string) => {
    if(lang === "ENG" || lang === "CRO"){
      Cookies.set('language', lang, {
        expires: 30,
        secure: false,
        sameSite: 'strict',
        path: '/'
      })

      console.log(`New Language Selected: ${Cookies.get("language")}`)
      setLanguage(lang);
    }
  }

  if(language === undefined){
    console.log("Default: ENG")
    handleLanguageChange("ENG");
  }

  console.log(`App Start Language: ${typeof Cookies.get("language")} ${Cookies.get("language")}`)

  return (
    <div className='flex w-full pt-30 justify-center text-center'>
      <div className='flex flex-col w-full justify-center items-center'>
        <h2 className='text-5xl sm:text-7xl md:text-8xl lg:9xl'>{language === "ENG" ? "Welcome!" : "Dobrodošli!"}</h2>
        <div className='flex flex-col md:flex-row pt-10 lg:pt-20 w-full justify-center items-center gap-3'>
          <input
            autoComplete="off"
            type="text"
            onChange={(e) => {
              setApiKeyInput(e.target.value)
            }}
            value={apiKeyInput}
            placeholder="1234abcd-1234-1234-1234-123456abcdef"
            className='w-3/4 md:w-1/4 text-center md:text-left white-border py-2'
          />
          <button
            onClick={async () => {
              if (apiKeyInput.trim() !== '') {
                await apiFetch("", {headers: {'x-api-key': apiKeyInput.trim()}}, false).then((res) => {
                  if (!res.ok) {
                    switch (res.status) {
                      case 401:
                        throw new Error(`Wrong API key!.`);
                      case 403:
                        throw new Error(`Unauthorized access.`);
                      default:
                        throw new Error(`Request failed with status code ${res.status}. Try again later.`);
                    }
                  }

                  handleSaveKey(apiKeyInput.trim());
                  onSuccess();
                }).catch(err => alert(`Network error: ${err}`))
              }
            }}
            className='red-button button-size py-2 px-10 flex justify-center items-center'
          >
            {language === "ENG" ? "save" : "sačuvaj"}
          </button>
        </div>
      </div>
      <div className='fixed top-5 right-5'>
        <select name="lang" id="lang" value={language === "ENG" ? 0 : 1} onChange={(e) => handleLanguageChange(Number(e.target.value) === 0 ? "ENG" : "CRO")} className='text-3xl white-border p-3'>
          <option value={0} className='dark-gray'>English</option>
          <option value={1} className='darker-gray'>Hrvatski</option>
        </select>
      </div>
    </div>
  )
}
