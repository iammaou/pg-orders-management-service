import Cookies from 'js-cookie'
import { useEffect, useState, useRef, type RefObject } from 'react'
import { OrderForm } from './OrderForm';
import { type EditOrder, type Order } from '../types/Interfaces'
import "../App.css"
import { apiFetch } from '../apiFetch';
import { useMediaQuery } from 'react-responsive';
import ConfirmDelete from './ConfirmDelete';
import FunnelForFilters from './FunnelForFilters';

interface props {
  onApiKeyReset: () => void,
  language: string | undefined
}

export const OrderStatusMap: Record<number, string> = {
  0: 'Created',
  1: 'Ordered',
  2: 'Arrived',
  3: 'Finished',
  4: 'Reported',
  5: 'Delivered',
};

const emptyOrder: Order = {
  id: '',
  name: '',
  quantityGroups: [
    {
      id: 0,
      groupKey: '',
      quantities: [
        {
          id: 0,
          size: '',
          quantity: 0
        }
      ]
    }
  ],
  status: 0,
  createdAt: '',
  deadline: '',
  totalPrice: 0,
  isHandover: false
}

export interface deleteArray {
  id: string,
  name: string,
  value: boolean
}

export const DataTable = ({ onApiKeyReset, language }: props) => {
  const [dataTableFormShown, setDataTableFormShown] = useState<boolean>(false);
  const [dataTableHidden, setDataTableHidden] = useState<boolean>(false)
  const [orderData, setOrderData] = useState<Order[]>([]);
  const [postOrPut, setPostOrPut] = useState<"POST" | "PUT">("POST");
  const [selectedId, setSelectedId] = useState<string>('');
  const [selectedOrder, setSelectedOrder] = useState<Order>(emptyOrder);
  const [selectedPage, setSelectedPage] = useState<number>(1);
  const [numberOfPages, setNumberOfPages] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [sortBy, setSortBy] = useState<"createdAt" | "deadline">("createdAt");
  const [descending, setDescending] = useState<boolean>(false);
  const [statusFilter, setStatusFilter] = useState<"Created" | "Ordered" | "Arrived" | "Finished" | "ReportedAsFinished" | "Delivered" | "null">("null");
  const [filterIsHandover, setFilterIsHandover] = useState<boolean>(false);
  const [deleteWindowVisible, setDeleteWindowVisible] = useState<boolean>(false);
  const [deleteOrderQue, setDeleteOrderQue] = useState<deleteArray[]>([]);
  const [isFetching, setIsFetching] = useState<boolean>(false);
  const [deleteSelected, setDeleteSelected] = useState<deleteArray[]>([]);
  const [numOfSelected, setNumOfSelected] = useState<number>(0);
  const [filterPopUpVisible, setFilterPopUpVisible] = useState<boolean>(false);
  const filterRef = useClickOutside<HTMLTableCellElement>(() => setFilterPopUpVisible(false));
  const [viewHistory, setViewHistory] = useState<boolean>(false);

  async function getOrders(signal?: AbortSignal) {
    console.log(viewHistory)
    if (!isFetching) {
      setIsFetching(true);
      await apiFetch(`?Page=${selectedPage}&PageSize=${pageSize}&SortBy=${sortBy}&IsDescending=${descending}${statusFilter === "null" ? "" : "&Status=" + statusFilter}&isHandover=${filterIsHandover}`, { method: 'GET', signal }, viewHistory).then((res) => {
        if (res.status === 401) {
          onApiKeyReset();
          return;
        }
        if (!res.ok) {
          throw new Error(`Get failed: ${res.status}`);
        } else {
          return res.json();
        }

      })
        .then((data) => {
          setSelectedPage(data.page);
          setNumberOfPages(Math.max(1, Math.ceil(data.totalCount / data.pageSize)));
          setPageSize(data.pageSize);

          var orderItems: Order[] = data.items;

          setOrderData(orderItems);

          var copyDeleteSelected: deleteArray[] = [];
          orderItems.forEach(order => {
            copyDeleteSelected = [...copyDeleteSelected, {
              id: order.id,
              name: order.name,
              value: false
            }]
          });

          setDeleteSelected(copyDeleteSelected);

        }).catch((err) => {
          alert(`Error: ${err}`)
        })
      setIsFetching(false);
    }
  }

  async function requestDelete() {
    setDeleteOrderQue(deleteSelected);
    setDataTableHidden(true);
    setDeleteWindowVisible(true);
  }

  const handleOrderForm = (method: "POST" | "PUT", id?: string) => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setPostOrPut(method);
    if (method === "PUT" && id) {
      setSelectedId(id)
    }
    dataTableFormShown == false ? setDataTableFormShown(true) : setDataTableFormShown(false);
  }

  const handleCheckboxClick = (index?: number) => {
    if(index === undefined) {
      const allSelected = numOfSelected === deleteSelected.length && deleteSelected.length >0;

      setDeleteSelected(prev => prev.map(o => ({...o, value: !allSelected})));
      return;
    } else{
      const i = index - 1;
      setDeleteSelected(prev => {
        return prev.map((order, j) => j === i ? {...order, value: !order.value} : order)
      }
      )
    }
  }

  useEffect(() => {
    let selected = 0;

    deleteSelected.forEach(order => {
      if (order.value === true) {
        selected++;
      }
    })
    setNumOfSelected(selected);
  }, [deleteSelected])

  useEffect(() => {
    const abortController = new AbortController();
    getOrders(abortController.signal);
  }, [selectedPage, descending, sortBy, statusFilter, filterIsHandover, viewHistory]);

  useEffect(() => {
    setSelectedPage(1);
  }, [descending, sortBy, statusFilter]);

  
  function useBreakpoint() {
    const isMobile = useMediaQuery({ query: '(max-width: 640px)' });
    const isTablet = useMediaQuery({ query: '(max-width: 1024px)' });
    
    return { isMobile, isTablet };
  }
  
  const { isMobile, isTablet } = useBreakpoint();
  
  useEffect(() => {
    if(dataTableHidden && !isMobile && selectedOrder.id !== ''){
      setSelectedOrder(emptyOrder);
      setDataTableHidden(false);
    }
  }, [isMobile])

  const handleSortChange = (newlySelected: "createdAt" | "deadline") => {
    if (sortBy === newlySelected) {
      setDescending(!descending);
    } else {
      setDescending(false);
    }
    setSortBy(newlySelected);
  }

  const handleOnViewMore = (index: number) => {
    if (isMobile) {
      setDataTableHidden(true);
      setSelectedOrder(orderData[index]);
    }
  }

  useEffect(() => {
    console.log(isMobile, viewHistory)
  }, [isMobile, viewHistory])

  const statusSelect = (index: number, order: Order) => {
    return <select className='white' name="statusSelect" id={`statusSelect-${index}`} value={order.status} onChange={
      async (e) => {
        try {
          const newStatus: number = Number(e.target.value);

          const payload: EditOrder = {
            name: order.name,
            deadline: order.deadline,
            totalPrice: order.totalPrice,
            quantityGroups: order.quantityGroups,
            createdAt: order.createdAt,
            status: newStatus,
            isHandover: order.isHandover
          }

          await apiFetch(order.id, { method: "PUT", body: JSON.stringify(payload) }, viewHistory).then((res) => {
            if (!res.ok) {
              throw new Error(`Order update failed: ${res.status}`)
            }

            setOrderData(prev => prev.map(o => o.id === order.id ? { ...o, status: newStatus } : o));
            setSelectedOrder(prev => prev.id === order.id ? { ...prev, status: newStatus } : prev);
          }).catch((err) => {
            alert(`Error: ${err}`)
          })

        } catch (e) {
          alert(`Error occured: ${e}`)
        }
      }}>
      <option value="0" className='dark-gray'>{language === "ENG" ? "Created" : "Kreirano"}</option>
      <option value="1" className='darker-gray'>{language === "ENG" ? "Ordered" : "Naručeno"}</option>
      <option value="2" className='dark-gray'>{language === "ENG" ? "Arrived" : "Roba došla"}</option>
      <option value="3" className='darker-gray'>{language === "ENG" ? "Finished" : "Otisnuto"}</option>
      <option value="4" className='dark-gray'>{language === "ENG" ? "Reported" : "Prijavljeno"}</option>
      <option value="5" className='darker-gray'>{language === "ENG" ? "Delivered" : "Dostavljeno"}</option>
    </select>
  }

  const breakLine = () => {
    return <div className='h-px w-full bg-white my-2'></div>;
  }

  function useClickOutside<T extends HTMLElement = HTMLElement>(callback: (event:MouseEvent | TouchEvent) => void
  ): RefObject<T | null> {
    const ref = useRef<T>(null);

    useEffect(() => {
      function handleClick(event: MouseEvent | TouchEvent){
        const target = event.target as Node;
        if(ref.current && !ref.current.contains(target)){
          callback(event);
        }
      }

      document.addEventListener('mousedown', handleClick);
      document.addEventListener('touchstart', handleClick);

      return () => {
        document.removeEventListener('mousedown', handleClick);
        document.removeEventListener('touchstart', handleClick);
      };
    }, [callback]);

    return ref;
  }

  return (
    <div className={`${Cookies.get('x-api-key') == undefined ? "hidden" : ""} relative w-full lg:w-5/6 text-white pt-5 mx-auto`}>
      <div className={`${dataTableHidden || dataTableFormShown ? "blur-sm pointer-events-none z-0" : ""} white-border p-1 `}>
        <table className='text-xl md:text-lg lg:text-3xl w-full text-center'>
          <thead className={`text-2xl md:text-md lg:text-3xl ${isFetching ? "" : "border-b"}`}>
            <tr className={isFetching ? "" : "hidden"}>
              <th colSpan={8}>
                {language === "ENG" ? "LOADING..." : "UČITAVANJE..."}
              </th>
            </tr>
            <tr className={!isFetching ? "" : "hidden"}>
              <th className={`${orderData.length === 0 ? "hidden" : ""}`}>
                <input type="checkbox" className='checkbox' checked={(() => {
                  let numOfSelected = 0;
                  deleteSelected.forEach(selection => {
                    if (selection.value == true) {
                      numOfSelected++;
                    }
                  })

                  if (numOfSelected === deleteSelected.length) return true;

                  return false;
                })()} name="checkbox-all" id="checkbox-all" onChange={() => handleCheckboxClick()} />
              </th>
              <th>{language === "ENG" ? "Name" : "Naslov"}</th>
              {
                !isMobile ? <th>{language === "ENG" ? "QuantityGroups" : "Grupe"}</th> : null
              }
              {
                !isMobile && !isTablet ?
                  <th className='text-center'>
                    <div className='flex justify-self-center gap-2'>
                      <button onClick={() => { handleSortChange("createdAt") }}>
                        {language === "ENG" ? "Created At" : "Kreirano"}
                      </button>

                      <p className={`${sortBy === "createdAt" ? "" : "hidden"} ${descending ? "rotate-180" : ""}`}>{"⏷"}
                      </p>
                    </div>
                  </th>
                  : null
              }
              {
                !isMobile ?
                <th>
                  <div className='flex justify-center gap-2'>
                    <button onClick={() => { handleSortChange("deadline") }}>
                      {language === "ENG" ? "Deadline" : "Rok isporuke"}
                    </button>
                    <p className={`${sortBy === "deadline" ? "" : "hidden"} ${descending ? "rotate-180" : ""}`}>{"⏷"}
                    </p>

                  </div>
                </th>
                : null
              }
              {
                !isMobile ?
                  <th>
                    {language === "ENG" ? "Status" : "Status"}
                  </th>
                  : null
              }

              {
                !isMobile && !isTablet ? <th>{language === "ENG" ? "Price" : "Cijena"}</th> : null
              }
              <th className={`w-10`} ref={filterRef}>
                <button className='button-size border-white border hover:bg-white hover:text-[#1f1f1f]' onClick={() => setFilterPopUpVisible(prev => !prev)}>{language === "ENG" ? "Filter" : "Filter"}</button>
                <div className={filterPopUpVisible ? "" : "hidden"}>
                  <FunnelForFilters setStatusFilter={(status:"Created" | "Ordered" | "Arrived" | "Finished" | "ReportedAsFinished" | "Delivered" | "null") => setStatusFilter(status)} filterIsHandover={filterIsHandover} toggleFilterIsHandover={() => setFilterIsHandover(prev => !prev)} showingHistory={viewHistory} isMobile={isMobile} isTablet={isTablet} language={language}/>
                </div>
              </th>
            </tr>
          </thead>
          <tbody>
            {orderData.map((order, index) => {
              return (
                <tr key={order.id} className={`${(index + 2) % 2 == 0 ? "bg-[#171717]" : ""} ${!isFetching ? "" : "hidden"}`}>
                  <td>
                    <input type="checkbox" className='checkbox' checked={deleteSelected[index].value} id={`checkbox-${index}`} onChange={() => handleCheckboxClick(index + 1)} />
                  </td>

                  <td>{order.name}</td>

                  {
                    !isMobile ?
                      <td>{order.quantityGroups.map((group) => {
                        return (
                          <div key={group.id} className='flex justify-center gap-3 text-left'>
                            <h4>{group.groupKey}</h4>
                            <div>{group.quantities.map((quantity) => {
                              return (
                                <div key={quantity.id}>
                                  <p>{quantity.size}-{quantity.quantity}{language === "ENG" ? "kom" : " pieces"}</p>
                                </div>
                              );
                            })}</div>
                          </div>
                        );
                      })}</td>
                      : null
                  }
                  {
                    !isMobile && !isTablet ? <td>{new Date(order.createdAt).toLocaleDateString("en-GB")}</td> : null
                  }
                  {
                    !isMobile ? <td>{new Date(order.deadline).toLocaleDateString("en-GB")}</td> : null
                  }

                  {
                    !isMobile ?
                      !viewHistory ?
                      <td>
                        {statusSelect(index, order)}
                      </td> :
                      <td>
                        {language === "ENG" ? "Deleted" : "Obrisano"}
                      </td>
                      : null
                  }
                  {
                    !isMobile && !isTablet ? <td>{`€${order.totalPrice}`}</td> : null
                  }
                  <td className='w-1/3 md:w-1/6 lg:w-1/20'>
                    <div className={`flex gap-1 justify-center`}>
                      {
                        isMobile ? <button className='button-size border border-white hover:bg-white hover:text-[#1f1f1f]' onClick={() => { handleOnViewMore(index) }}>{language === "ENG" ? "View More" : "Pogledaj Više"}</button> : null
                      }
                      <button className={`button-size border-white border hover:bg-white hover:text-[#1f1f1f] ${viewHistory ? "hidden" : null}`} onClick={() => handleOrderForm("PUT", order.id)}>
                        {language === "ENG" ? "Edit" : "Uredi"}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className={`${dataTableHidden || dataTableFormShown || isFetching || viewHistory ? "hidden" : null} text-center flex justify-center text-xl lg:text-5xl fixed ${isMobile ? "bottom-2.5 right-5" : "bottom-10 right-20"} rounded-lg border border-[#980b17] bg-[#e81123] hover:bg-[#980b17]`}>
        <button
          type="button"
          className={`flex items-center justify-center w-5 h-5 p-10`}
          onClick={() => {
            handleOrderForm("POST");
          }}
        >
          +
        </button>
      </div>
      <div className={`${numOfSelected === 0 || dataTableHidden || dataTableFormShown ? "hidden" : ""} text-center flex justify-center text-lg lg:text-2xl fixed  ${isMobile ? viewHistory ? "right-5 bottom-2.5" : "right-5 bottom-25" : "bottom-10 right-45"}`}>
        <button
          onClick={() => requestDelete()}
          className={`w-30 h-20.5 items-center rounded-lg border border-[#980b17] bg-[#e81123] hover:bg-[#980b17]`}>
          {language === "ENG" ? "Delete" : "Obriši"}
        </button>
      </div>
      <div className={`text-center flex justify-center text-lg lg:text-2xl fixed  ${isMobile ? "bottom-2.5 left-5" : "bottom-10 left-20"}`}>
        <button
          className={`w-30 h-20.5 items-center rounded-lg border ${viewHistory ? "border-white bg-[#1f1f1f] hover:bg-white hover:text-[#1f1f1f]" : "border-[#980b17] bg-[#e81123] hover:bg-[#980b17]"}`}
          onClick={() => setViewHistory(prev => !prev)}
        >{language === "ENG" ? "History" : "Povijest"}</button>
      </div>
      {
        (dataTableHidden && isMobile && selectedOrder.id !== '') ?
          <div className='dark-gray absolute text-2xl w-3/4 white-border top-3 z-1 p-4 flex justify-center left-1/2 -translate-x-1/2'>
            <div className='w-full relative'>
              <button
                type="button"
                className='red-button absolute right-0 px-3 rounded-lg'
                onClick={() => {
                  setSelectedOrder(emptyOrder);
                  setDataTableHidden(false);
                }}
              >X</button>
              <h3 className='pt-2 text-center'>{`${selectedOrder.name}`}</h3>
              {breakLine()}
              <div className='pl-3'>
                {selectedOrder.quantityGroups.map((_, index) => {
                  return <div key={`quantityGroup-${index}`}>
                    <h3>{`${selectedOrder.quantityGroups[index].groupKey}`}</h3>
                    <div className='pl-7'>
                      {
                        selectedOrder.quantityGroups[index].quantities.map((_, jndex) => {
                          return <div key={`quantity-${jndex}`}>
                            <h3>{`${selectedOrder.quantityGroups[index].quantities[jndex].size}-${selectedOrder.quantityGroups[index].quantities[jndex].quantity}`}</h3>
                          </div>
                        })
                      }
                    </div>
                  </div>
                })}
              </div>
              {breakLine()}
              <h3>{`${language === "ENG" ? "Created At:" : "Kreirano:"} ${new Date(selectedOrder.createdAt).toLocaleDateString("en-GB")}`}</h3>
              <h3>{`${language === "ENG" ? "Deadline At:" : "Rok:"} ${new Date(selectedOrder.deadline).toLocaleDateString("en-GB")}`}</h3>
              <h3>{`${language === "ENG" ? "Price:" : "Cijena"} €${selectedOrder.totalPrice}`}</h3>
              <h3>{language === "ENG" ? "Status: Deleted" : "Status: Obrisano"}</h3>
            </div>
          </div>
          : null
      }
      <OrderForm dataTableFormShown={dataTableFormShown} postOrPut={postOrPut} selectedId={selectedId} setSelectedId={() => setSelectedId("")} onClose={() => {
        setDataTableFormShown(false);
        setDataTableHidden(false);
      }} orderData={orderData} onSuccessPOST={(data: Order) => {
        if (orderData.length >= 10) {
          setNumberOfPages(prev => prev + 1);
        }
        setOrderData(prev => prev.length >= 10 ? [...prev] : [...prev, data]);
        setDeleteSelected(prev => [...prev, {
          id: data.id,
          name: data.name,
          value: false
        }])
      }} onSuccessPUT={(data: Order) => {
        setOrderData(prev => prev.map(order => order.id === data.id ? data : order));
      }} language={language}/>
      <ConfirmDelete orderQue={deleteOrderQue} viewHistory={viewHistory} deleteWindowVisible={deleteWindowVisible} onClose={() => {
        setDeleteOrderQue([]);
        setDeleteWindowVisible(false);
        setDataTableHidden(false);

      }} onDelete={(id: string) => {
        setOrderData(prev => {
          const next = prev.filter(order => order.id !== id);
          if (next.length < 1) {
            setSelectedPage(page => page === 1 ? page : page - 1);
          }
          return next;
        });
        setDeleteSelected(prev => {
          return prev.filter(order => order.id !== id)
        });

        const abortController = new AbortController();
        getOrders(abortController.signal);
      }} language={language}/>
      <div className={`flex text-3xl pt-5 gap-2 justify-center ${dataTableHidden || dataTableFormShown || isFetching ? "hidden" : null}`}>
        <button onClick={() => { setSelectedPage(page => page === 1 ? page : page - 1) }}>{"<"}</button>
        <p>{`${selectedPage}/${numberOfPages}`}</p>
        <button onClick={() => { setSelectedPage(page => page === numberOfPages ? page : page + 1) }}>{">"}</button>
      </div>
    </div>
  )
}
