import { useEffect, useState } from "react";

const PRODUCTS = [
  { id: 1, name: "Cola", price: 15000 },
  { id: 2, name: "Fanta", price: 14000 },
  { id: 3, name: "Pepsi", price: 13000 },
  { id: 4, name: "Coffee", price: 20000 },
  { id: 5, name: "Chips", price: 10000 },
];

export default function BilliardDashboard() {
  const [tables, setTables] = useState([
    {
      id: 1,
      name: "Stol 1",
      running: false,
      sekund: 0,
      minut: 0,
      soat: 0,
      startTime: "",
      pricePerHour: 35000,
      products: [],
    },
  ]);

  const [showAddTable, setShowAddTable] = useState(false);
  const [showBar, setShowBar] = useState(false);
  const [showCheck, setShowCheck] = useState(false);

  const [selectedTable, setSelectedTable] = useState(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setTables((prev) =>
        prev.map((table) => {
          if (!table.running) return table;

          let sekund = table.sekund + 1;
          let minut = table.minut;
          let soat = table.soat;

          if (sekund >= 60) {
            sekund = 0;
            minut++;
          }

          if (minut >= 60) {
            minut = 0;
            soat++;
          }

          return {
            ...table,
            sekund,
            minut,
            soat,
          };
        }),
      );
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  function addTable() {
    const newTable = {
      id: Date.now(),
      name: `Stol ${tables.length + 1}`,
      running: false,
      sekund: 0,
      minut: 0,
      soat: 0,
      startTime: "",
      pricePerHour: 35000,
      products: [],
    };

    setTables([...tables, newTable]);
    setShowAddTable(false);
  }

  function startTable(id) {
    setTables((prev) =>
      prev.map((table) =>
        table.id === id
          ? {
              ...table,
              running: true,
              startTime: table.startTime || new Date().toLocaleTimeString(),
            }
          : table,
      ),
    );
  }

  function stopTable(id) {
    setTables((prev) =>
      prev.map((table) =>
        table.id === id
          ? {
              ...table,
              running: false,
            }
          : table,
      ),
    );
  }

  function addProduct(product) {
    setTables((prev) =>
      prev.map((table) => {
        if (table.id !== selectedTable.id) return table;

        const exists = table.products.find((p) => p.id === product.id);

        if (exists) {
          return {
            ...table,
            products: table.products.map((p) =>
              p.id === product.id ? { ...p, count: p.count + 1 } : p,
            ),
          };
        }

        return {
          ...table,
          products: [
            ...table.products,
            {
              ...product,
              count: 1,
            },
          ],
        };
      }),
    );
  }

  function removeProduct(productId) {
    setTables((prev) =>
      prev.map((table) => {
        if (table.id !== selectedTable.id) return table;

        return {
          ...table,
          products: table.products
            .map((p) => (p.id === productId ? { ...p, count: p.count - 1 } : p))
            .filter((p) => p.count > 0),
        };
      }),
    );
  }

  async function handleCheckout(tableId) {
    const table = tables.find((t) => t.id === tableId);

    if (!table) return;

    const total = calculateTableTotal(table);

    const payload = {
      tableName: table.name,
      startTime: table.startTime,
      time: `${String(table.soat).padStart(2, "0")}:${String(
        table.minut,
      ).padStart(2, "0")}:${String(table.sekund).padStart(2, "0")}`,
      total,
      products: table.products,
      createdAt: new Date(),
    };

    try {
      await fetch("http://localhost:3001/api/checks", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      setTables((prev) =>
        prev.map((t) =>
          t.id === tableId
            ? {
                ...t,
                running: false,
                sekund: 0,
                minut: 0,
                soat: 0,
                startTime: "",
                products: [],
              }
            : t,
        ),
      );

      setShowCheck(false);

      alert("Check saqlandi va stol tozalandi");
    } catch (error) {
      console.log(error);
      alert("Server error");
    }
  }

  const jami = tables.length;
  const band = tables.filter((t) => t.running).length;
  const bosh = jami - band;

  return (
    <div className="min-h-screen bg-[#0b1120] text-white flex">
      <aside className="w-64 bg-[#08101d] p-5 border-r border-gray-800">
        <h1 className="text-2xl font-bold mb-8">🎱 BILLIARD CLUB</h1>

        <button
          onClick={() => setShowAddTable(true)}
          className="w-full bg-green-600 hover:bg-green-700 rounded-xl py-3"
        >
          + Add Stol
        </button>
      </aside>

      <main className="flex-1 p-6">
        <div className="grid grid-cols-4 gap-4 mb-6">
          <TopCard title="Jami stol" value={jami} />
          <TopCard title="Bo'sh stol" value={bosh} />
          <TopCard title="Band stol" value={band} />
          <TopCard
            title="Daromad"
            value={`${calculateRevenue(tables).toLocaleString()} so'm`}
          />
        </div>

        <div className="grid grid-cols-5 gap-4">
          {tables.map((table) => {
            const total = calculateTableTotal(table);

            return (
              <div key={table.id} className="bg-[#111827] rounded-2xl p-4">
                <div className="flex justify-between mb-3">
                  <h2 className="font-bold">{table.name}</h2>

                  <span
                    className={`text-sm ${
                      table.running ? "text-red-500" : "text-green-500"
                    }`}
                  >
                    {table.running ? "Band" : "Bo'sh"}
                  </span>
                </div>

                <div className="h-24 bg-green-800 rounded-xl flex items-center justify-center text-5xl mb-4">
                  🎱
                </div>

                <div className="space-y-1 text-sm text-gray-300">
                  <p>
                    {String(table.soat).padStart(2, "0")}:
                    {String(table.minut).padStart(2, "0")}:
                    {String(table.sekund).padStart(2, "0")}
                  </p>

                  <p>Start: {table.startTime || "-"}</p>
                </div>

                <div className="flex gap-2 mt-4">
                  <button
                    onClick={() => startTable(table.id)}
                    className="flex-1 bg-green-600 py-2 rounded-lg"
                  >
                    Start
                  </button>

                  <button
                    onClick={() => stopTable(table.id)}
                    className="flex-1 bg-red-600 py-2 rounded-lg"
                  >
                    Stop
                  </button>
                </div>

                <div className="flex gap-2 mt-2">
                  <button
                    onClick={() => {
                      setSelectedTable(table);
                      setShowBar(true);
                    }}
                    className="flex-1 bg-yellow-600 py-2 rounded-lg"
                  >
                    Bar
                  </button>

                  <button
                    onClick={() => {
                      setSelectedTable(table);
                      setShowCheck(true);
                    }}
                    className="flex-1 bg-blue-600 py-2 rounded-lg"
                  >
                    Check
                  </button>
                </div>

                <div className="mt-4 text-yellow-400 font-bold">
                  {total.toLocaleString()} so'm
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {showAddTable && (
        <Modal title="Yangi Stol">
          <button
            onClick={addTable}
            className="w-full bg-green-600 py-3 rounded-xl"
          >
            Stol Qo'shish
          </button>

          <CloseButton onClick={() => setShowAddTable(false)} />
        </Modal>
      )}

      {showBar && selectedTable && (
        <Modal title={`${selectedTable.name} Bar`}>
          <div className="space-y-3">
            {PRODUCTS.map((product) => {
              const current = tables
                .find((t) => t.id === selectedTable.id)
                ?.products.find((p) => p.id === product.id);

              return (
                <div
                  key={product.id}
                  className="flex items-center justify-between bg-[#1f2937] p-3 rounded-xl"
                >
                  <div>
                    <p>{product.name}</p>

                    <p className="text-sm text-gray-400">
                      {product.price.toLocaleString()} so'm
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => removeProduct(product.id)}
                      className="bg-red-600 w-8 h-8 rounded"
                    >
                      -
                    </button>

                    <span>{current?.count || 0}</span>

                    <button
                      onClick={() => addProduct(product)}
                      className="bg-green-600 w-8 h-8 rounded"
                    >
                      +
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <CloseButton onClick={() => setShowBar(false)} />
        </Modal>
      )}

      {showCheck && selectedTable && (
        <Modal title={`${selectedTable.name} Check`}>
          {(() => {
            const table = tables.find((t) => t.id === selectedTable.id);

            const total = calculateTableTotal(table);

            return (
              <>
                <div className="space-y-2 mb-5">
                  <p>
                    Time: {String(table.soat).padStart(2, "0")}:
                    {String(table.minut).padStart(2, "0")}:
                    {String(table.sekund).padStart(2, "0")}
                  </p>

                  <p>Start: {table.startTime}</p>
                </div>

                <div className="space-y-2 mb-5">
                  {table.products.map((p) => (
                    <div key={p.id} className="flex justify-between">
                      <span>
                        {p.name} x {p.count}
                      </span>

                      <span>{(p.price * p.count).toLocaleString()} so'm</span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-gray-700 pt-4 text-2xl font-bold text-yellow-400">
                  {total.toLocaleString()} so'm
                </div>

                <button
                  onClick={() => handleCheckout(table.id)}
                  className="w-full mt-4 bg-green-600 py-3 rounded-xl"
                >
                  Print Check
                </button>
              </>
            );
          })()}

          <CloseButton onClick={() => setShowCheck(false)} />
        </Modal>
      )}
    </div>
  );
}

function TopCard({ title, value }) {
  return (
    <div className="bg-[#111827] rounded-2xl p-4">
      <p className="text-gray-400">{title}</p>

      <h2 className="text-3xl font-bold mt-2">{value}</h2>
    </div>
  );
}

function Modal({ children, title }) {
  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
      <div className="bg-[#111827] p-6 rounded-2xl w-[400px]">
        <h2 className="text-2xl font-bold mb-5">{title}</h2>

        {children}
      </div>
    </div>
  );
}

function CloseButton({ onClick }) {
  return (
    <button
      onClick={onClick}
      className="w-full mt-4 bg-gray-700 py-3 rounded-xl"
    >
      Close
    </button>
  );
}

function calculateTableTotal(table) {
  const totalMinutes = table.soat * 60 + table.minut + table.sekund / 60;

  const gamePrice = (table.pricePerHour / 60) * totalMinutes;

  const productsPrice = table.products.reduce(
    (acc, p) => acc + p.price * p.count,
    0,
  );

  return Math.round(gamePrice + productsPrice);
}

function calculateRevenue(tables) {
  return tables.reduce((acc, table) => acc + calculateTableTotal(table), 0);
}
