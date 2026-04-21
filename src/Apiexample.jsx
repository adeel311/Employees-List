import React, { useEffect, useState } from "react";
import Fuse from "fuse.js";

const Apiexample = () => {
  const [employees, setEmployees] = useState([]);
  const [filteredEmployees, setFilteredEmployees] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortConfig, setSortConfig] = useState({
    key: "Hiring_TestID",
    order: "asc",
  });

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20; // Increased to 20 entries per page

  const activationUrl =
    "https://api.findofficers.com/hiring_test/get_activation_code";
  const employeesUrl =
    "https://api.findofficers.com/hiring_test/get_all_employee";

  useEffect(() => {
    async function fetchEmployees() {
      try {
        const activationRes = await fetch(activationUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
        });

        if (!activationRes.ok)
          throw new Error("Failed to fetch activation code");

        const activationData = await activationRes.json();
        if (!activationData.activationCode)
          throw new Error("Activation code is missing");

        const activationCode = activationData.activationCode;

        const employeesRes = await fetch(employeesUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ activationCode }),
        });

        if (!employeesRes.ok) {
          const errorText = await employeesRes.text();
          throw new Error(`Failed to fetch employees: ${errorText}`);
        }

        const employeesData = await employeesRes.json();
        if (!Array.isArray(employeesData))
          throw new Error("Invalid employee data format");

        setEmployees(employeesData);
        setFilteredEmployees(employeesData);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    }

    fetchEmployees();
  }, []);

  // Sorting function
  const handleSort = (key) => {
    let order = "asc";
    if (sortConfig.key === key && sortConfig.order === "asc") {
      order = "desc";
    }

    const sortedEmployees = [...filteredEmployees].sort((a, b) => {
      if (a[key] === null) return 1;
      if (b[key] === null) return -1;
      if (a[key] === b[key]) return 0;

      return order === "asc"
        ? a[key]
            .toString()
            .localeCompare(b[key].toString(), undefined, { numeric: true })
        : b[key]
            .toString()
            .localeCompare(a[key].toString(), undefined, { numeric: true });
    });

    setFilteredEmployees(sortedEmployees);
    setSortConfig({ key, order });
  };

  // Function to show sorting arrow
  const getSortArrow = (key) => {
    if (sortConfig.key === key) {
      return sortConfig.order === "asc" ? "▲" : "▼";
    }
    return "";
  };

  // Search function using Fuse.js
  const handleSearch = (query) => {
    setSearchQuery(query);
    if (!query) {
      setFilteredEmployees(employees);
      return;
    }

    const fuse = new Fuse(employees, {
      keys: ["Hiring_TestID", "firstName", "lastName", "city", "country"],
      threshold: 0.3,
    });

    const result = fuse.search(query).map(({ item }) => item);
    setFilteredEmployees(result);
    setCurrentPage(1); // Reset to first page after search
  };

  // Pagination logic
  const totalPages = Math.ceil(filteredEmployees.length / itemsPerPage);
  const paginatedEmployees = filteredEmployees.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const nextPage = () =>
    setCurrentPage((prev) => Math.min(prev + 1, totalPages));
  const prevPage = () => setCurrentPage((prev) => Math.max(prev - 1, 1));

  return (
    <div className="p-4">
      <h1 className="text-center text-xl font-bold mb-4">Employees List</h1>

      {/* Search Bar (Right-Aligned) */}
      <div className="mb-4 px-4">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => handleSearch(e.target.value)}
          placeholder="Search..."
          className="p-2 border rounded w-1/3 flex justify-end"
        />
      </div>

      {loading && <p className="text-center">Loading...</p>}
      {error && <p className="text-center text-red-500">{error}</p>}

      {!loading && !error && filteredEmployees.length > 0 ? (
        <>
          <table className="w-full border-collapse border border-gray-300">
            <thead>
              <tr className="bg-gray-200">
                <th
                  className="border border-gray-300 px-4 py-2 cursor-pointer"
                  onClick={() => handleSort("Hiring_TestID")}
                >
                  TestID {getSortArrow("Hiring_TestID")}
                </th>
                <th
                  className="border border-gray-300 px-4 py-2 cursor-pointer"
                  onClick={() => handleSort("firstName")}
                >
                  Name {getSortArrow("firstName")}
                </th>
                <th className="border border-gray-300 px-4 py-2">
                  Employee ID
                </th>
                <th className="border border-gray-300 px-4 py-2">Email</th>
                <th className="border border-gray-300 px-4 py-2">Phone</th>
                <th
                  className="border border-gray-300 px-4 py-2 cursor-pointer"
                  onClick={() => handleSort("city")}
                >
                  City {getSortArrow("city")}
                </th>
                <th
                  className="border border-gray-300 px-4 py-2 cursor-pointer"
                  onClick={() => handleSort("country")}
                >
                  Country {getSortArrow("country")}
                </th>
              </tr>
            </thead>
            <tbody>
              {paginatedEmployees.map((employee) => (
                <tr key={employee.Hiring_TestID} className="text-center">
                  <td className="border border-gray-300 px-4 py-2">
                    {employee.Hiring_TestID || "N/A"}
                  </td>
                  <td className="border border-gray-300 px-4 py-2">
                    {employee.firstName + " " + employee.lastName || "N/A"}
                  </td>
                  <td className="border border-gray-300 px-4 py-2">
                    {employee.employeeID || "N/A"}
                  </td>
                  <td className="border border-gray-300 px-4 py-2">
                    {employee.email || "N/A"}
                  </td>
                  <td className="border border-gray-300 px-4 py-2">
                    {employee.phoneNumber || "N/A"}
                  </td>
                  <td className="border border-gray-300 px-4 py-2">
                    {employee.city || "N/A"}
                  </td>
                  <td className="border border-gray-300 px-4 py-2">
                    {employee.country || "N/A"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Pagination Controls */}
          <div className="flex justify-center mt-4 space-x-4">
            <button
              className="px-4 py-2 bg-gray-300 rounded"
              disabled={currentPage === 1}
              onClick={prevPage}
            >
              Previous
            </button>
            <span>
              Page {currentPage} of {totalPages}
            </span>
            <button
              className="px-4 py-2 bg-gray-300 rounded"
              disabled={currentPage === totalPages}
              onClick={nextPage}
            >
              Next
            </button>
          </div>
        </>
      ) : (
        !loading && <p className="text-center">No employees found</p>
      )}
    </div>
  );
};

export default Apiexample;
