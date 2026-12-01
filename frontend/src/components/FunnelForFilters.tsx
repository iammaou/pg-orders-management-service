import "../App.css"

interface props {
  setStatusFilter: (status: "Created" | "Ordered" | "Arrived" | "Finished" | "ReportedAsFinished" | "Delivered" | "null") => void,
  filterIsHandover: boolean,
  showingHistory: boolean,
  toggleFilterIsHandover: () => void,
  isMobile: boolean,
  isTablet: boolean,
  language: string | undefined
}

function FunnelForFilters({ setStatusFilter, filterIsHandover, toggleFilterIsHandover, showingHistory, isMobile, language }: props) {
  return (
    <div className={`absolute lg:w-200px lg:h-27 sm:h-24 flex justify-end top-22 lg:-right-20 sm:right-4 text-xl md:text-lg lg:text-3xl ${isMobile ? "right-4.5" : ""}`}>
      <div className={`bg-[#1f1f1f] white-border flex flex-col gap-1 w-full px-3 py-1`}>
        <div className="flex gap-1 justify-center items-center">
          <h1>{language === "ENG" ? "Handover" : "Primopredaja"}?</h1>
          <input type="checkbox" className="checkbox" checked={filterIsHandover} onChange={toggleFilterIsHandover} />
        </div>
        <div className={`${showingHistory ? "hidden" : ""}`}>
          <select name="filter" id="filter" onChange={(e) => {
            const newStatus = Number(e.target.value);
            switch (newStatus) {
              case 0: setStatusFilter("Created"); break;
              case 1: setStatusFilter("Ordered"); break;
              case 2: setStatusFilter("Arrived"); break;
              case 3: setStatusFilter("Finished"); break;
              case 4: setStatusFilter("ReportedAsFinished"); break;
              case 5: setStatusFilter("Delivered"); break;
              default: setStatusFilter("null"); break;
            }
          }}>
            <option value="null" className="dark-gray">{language === "ENG" ? "No Filter" : "Nema filtera"}</option>
            <option value="0" className='dark-gray'>{language === "ENG" ? "Created" : "Kreirano"}</option>
            <option value="1" className='darker-gray'>{language === "ENG" ? "Ordered" : "Naručeno"}</option>
            <option value="2" className='dark-gray'>{language === "ENG" ? "Arrived" : "Roba došla"}</option>
            <option value="3" className='darker-gray'>{language === "ENG" ? "Finished" : "Otisnuto"}</option>
            <option value="4" className='dark-gray'>{language === "ENG" ? "Reported" : "Prijavljeno"}</option>
            <option value="5" className='darker-gray'>{language === "ENG" ? "Delivered" : "Dostavljeno"}</option>
          </select>
        </div>
      </div>
    </div>
  )
}

export default FunnelForFilters