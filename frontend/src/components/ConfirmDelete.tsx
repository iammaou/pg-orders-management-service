import { useState } from 'react';
import '../App.css';
import { apiFetch } from '../apiFetch';
import type { deleteArray } from './DataTable';

interface props {
  orderQue: deleteArray[],
  deleteWindowVisible: boolean,
  onClose: () => void,
  onDelete: (id:string) => void,
  viewHistory: boolean,
  language:string | undefined
}


function ConfirmDelete({ deleteWindowVisible, orderQue, onClose, onDelete, viewHistory, language }: props) {
  const deleteOrder = async (id: string): Promise<boolean> => {
    const res = await apiFetch(id, { method: 'DELETE' }, viewHistory);
  
    if (!res.ok) {
      alert(`Delete Failed: ${res.status}`);
      return false;
    } else {
      return true;
    }
  }

  const onYes = async () => {
    orderQue.forEach(async order => {
      if (order.id !== '' && order.value === true && !processing) {
        setProcessing(true);
        const ok = await deleteOrder(order.id);
  
        if (ok) {
          onDelete(order.id);
        }
      }
    })
    onClose();
    setProcessing(false);
  }

  const [processing, setProcessing] = useState<boolean>(false);
  return (
    <div role='dialog' className={`${deleteWindowVisible ? "" : "hidden"} absolute white-border top-50 lg:top-30 left-[50%] translate-x-[-50%] p-4 w-3/5 lg:w-2/7  dark-gray text-2xl flex flex-col gap-5`}>
      <h2>{language === "ENG" ? "Are you sure you want to delete below listed orders?" : "Jeste li sigurni da želite obrisati dolje navedene narudžbe?"}</h2>
      {
        orderQue.map((order, index) => {
          if(order.value === true){
            return <h3 key={`orderName-${index}`}>{order.name}</h3>
          }
        })
      }
      <div className='flex gap-3 justify-end'>
        <button type='button' onClick={() => { onYes() }} className='red-button button-size'>{language === "ENG" ? processing ? "Deleting..." : "Yes" : processing ? "Brisanje..." : "Da"}</button>
        <button autoFocus type='button' onClick={() => { 
          setProcessing(false);
          onClose() 
          }} className='white-border button-size hover:bg-white hover:text-black'>{language === "ENG" ? "No" : "Ne"}</button>

      </div>
    </div>
  )
}

export default ConfirmDelete