import {
  useEffect,
  useMemo,
  useState
} from "react";

import {
  useNavigate
} from "react-router-dom";

import {
  getTeamMembers,
  addTeamMember,
  updateTeamMemberRole,
  updateTeamMemberStatus,
  deleteTeamMember
} from "../../api/teamApi";


export default function TeamManagement() {

  const navigate = useNavigate();


  // ==========================================
  // USER
  // ==========================================

  const user = JSON.parse(
    localStorage.getItem("user") || "null"
  );


  // ==========================================
  // COMPANY ID
  // ==========================================

  const companyId =
    user?.companyId ||
    user?.company?.id ||
    localStorage.getItem("companyId");


  // ==========================================
  // STATE
  // ==========================================

  const [
    members,
    setMembers
  ] = useState([]);

  const [
    loading,
    setLoading
  ] = useState(true);

  const [
    error,
    setError
  ] = useState("");

  const [
    search,
    setSearch
  ] = useState("");

  const [
    showAddModal,
    setShowAddModal
  ] = useState(false);

  const [
    saving,
    setSaving
  ] = useState(false);

  const [
    actionLoading,
    setActionLoading
  ] = useState(null);

  const [
    selectedMember,
    setSelectedMember
  ] = useState(null);

  const [
    showDeleteModal,
    setShowDeleteModal
  ] = useState(false);


  // ==========================================
  // FORM
  // ==========================================

  const [
    form,
    setForm
  ] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    role: "EMPLOYEE"
  });


  // ==========================================
  // LOAD TEAM
  // ==========================================

  const loadTeam = async () => {

    if (!companyId) {

      setError(
        "Company information not found."
      );

      setLoading(false);

      return;
    }

    try {

      setLoading(true);

      setError("");

      const data =
        await getTeamMembers(
          companyId
        );

      setMembers(
        Array.isArray(data)
          ? data
          : []
      );

    } catch (err) {

      console.error(
        "Failed to load team:",
        err
      );

      setError(
        err.response?.data?.message ||
        "Unable to load team members."
      );

    } finally {

      setLoading(false);

    }
  };


  // ==========================================
  // INITIAL LOAD
  // ==========================================

  useEffect(() => {

    loadTeam();

  }, [companyId]);


  // ==========================================
  // FORM CHANGE
  // ==========================================

  const handleChange = (
    event
  ) => {

    const {
      name,
      value
    } = event.target;

    setForm(
      previous => ({
        ...previous,
        [name]: value
      })
    );
  };


  // ==========================================
  // ADD MEMBER
  // ==========================================

  const handleAddMember = async (
    event
  ) => {

    event.preventDefault();

    if (!companyId) {
      return;
    }

    try {

      setSaving(true);

      const created =
        await addTeamMember(
          companyId,
          form
        );

      setMembers(
        previous => [
          ...previous,
          created
        ]
      );

      setForm({
        name: "",
        email: "",
        phone: "",
        password: "",
        role: "EMPLOYEE"
      });

      setShowAddModal(false);

    } catch (err) {

      console.error(
        "Failed to add team member:",
        err
      );

      alert(
        err.response?.data?.message ||
        "Unable to add team member."
      );

    } finally {

      setSaving(false);

    }
  };


  // ==========================================
  // CHANGE ROLE
  // ==========================================

  const handleRoleChange = async (
    member,
    newRole
  ) => {

    if (
      member.role === newRole
    ) {
      return;
    }

    try {

      setActionLoading(
        member.membershipId
      );

      const updated =
        await updateTeamMemberRole(
          companyId,
          member.membershipId,
          newRole
        );

      setMembers(
        previous =>
          previous.map(
            item =>
              item.membershipId ===
              member.membershipId
                ? updated
                : item
          )
      );

    } catch (err) {

      console.error(
        "Failed to update role:",
        err
      );

      alert(
        err.response?.data?.message ||
        "Unable to update role."
      );

    } finally {

      setActionLoading(null);

    }
  };


  // ==========================================
  // TOGGLE STATUS
  // ==========================================

  const handleToggleStatus = async (
    member
  ) => {

    const newStatus =
      member.status === "ACTIVE"
        ? "INACTIVE"
        : "ACTIVE";


    try {

      setActionLoading(
        member.membershipId
      );

      const updated =
        await updateTeamMemberStatus(
          companyId,
          member.membershipId,
          newStatus
        );

      setMembers(
        previous =>
          previous.map(
            item =>
              item.membershipId ===
              member.membershipId
                ? updated
                : item
          )
      );

    } catch (err) {

      console.error(
        "Failed to update status:",
        err
      );

      alert(
        err.response?.data?.message ||
        "Unable to update member status."
      );

    } finally {

      setActionLoading(null);

    }
  };


  // ==========================================
  // DELETE
  // ==========================================

  const confirmDelete = (
    member
  ) => {

    setSelectedMember(
      member
    );

    setShowDeleteModal(
      true
    );
  };


  const handleDelete = async () => {

    if (!selectedMember) {
      return;
    }

    try {

      setActionLoading(
        selectedMember.membershipId
      );

      await deleteTeamMember(
        companyId,
        selectedMember.membershipId
      );

      setMembers(
        previous =>
          previous.filter(
            item =>
              item.membershipId !==
              selectedMember.membershipId
          )
      );

      setShowDeleteModal(false);

      setSelectedMember(null);

    } catch (err) {

      console.error(
        "Failed to delete team member:",
        err
      );

      alert(
        err.response?.data?.message ||
        "Unable to remove team member."
      );

    } finally {

      setActionLoading(null);

    }
  };


  // ==========================================
  // FILTER MEMBERS
  // ==========================================

  const filteredMembers =
    useMemo(() => {

      const query =
        search
          .trim()
          .toLowerCase();

      if (!query) {
        return members;
      }

      return members.filter(
        member =>
          member.name
            ?.toLowerCase()
            .includes(query) ||

          member.email
            ?.toLowerCase()
            .includes(query) ||

          member.role
            ?.toLowerCase()
            .includes(query)
      );

    }, [
      members,
      search
    ]);


  // ==========================================
  // COUNTS
  // ==========================================

  const activeCount =
    members.filter(
      member =>
        member.status === "ACTIVE"
    ).length;

  const inactiveCount =
    members.filter(
      member =>
        member.status !== "ACTIVE"
    ).length;


  // ==========================================
  // NO COMPANY
  // ==========================================

  if (!companyId) {

    return (

      <div className="
        flex
        min-h-[400px]
        items-center
        justify-center
      ">

        <div className="
          rounded-2xl
          border
          border-red-100
          bg-white
          p-8
          text-center
          shadow-sm
        ">

          <div className="
            mx-auto
            flex
            h-14
            w-14
            items-center
            justify-center
            rounded-full
            bg-red-50
            text-2xl
          ">

            ⚠️

          </div>

          <h2 className="
            mt-4
            text-lg
            font-bold
            text-gray-900
          ">

            Company information not found

          </h2>

          <p className="
            mt-2
            text-sm
            text-gray-500
          ">

            Please make sure your company is configured correctly.

          </p>

        </div>

      </div>

    );
  }


  // ==========================================
  // MAIN
  // ==========================================

  return (

    <div className="
      space-y-6
    ">


      {/* ======================================
          HEADER
      ====================================== */}

      <div className="
        flex
        flex-col
        gap-4
        sm:flex-row
        sm:items-center
        sm:justify-between
      ">

        <div>

          <h1 className="
            text-2xl
            font-bold
            tracking-tight
            text-gray-900
          ">

            Team Management

          </h1>

          <p className="
            mt-1
            text-sm
            text-gray-500
          ">

            Manage your company's team members and roles.

          </p>

        </div>


        <button
          onClick={() =>
            setShowAddModal(true)
          }
          className="
            inline-flex
            items-center
            justify-center
            gap-2
            rounded-xl
            bg-blue-600
            px-5
            py-3
            text-sm
            font-semibold
            text-white
            shadow-sm
            transition
            hover:bg-blue-700
          "
        >

          <span className="text-lg">
            +
          </span>

          Add Team Member

        </button>

      </div>


      {/* ======================================
          SUMMARY CARDS
      ====================================== */}

      <div className="
        grid
        grid-cols-1
        gap-4
        sm:grid-cols-3
      ">


        {/* TOTAL */}

        <div className="
          rounded-2xl
          border
          border-gray-200
          bg-white
          p-5
          shadow-sm
        ">

          <p className="
            text-sm
            font-medium
            text-gray-500
          ">

            Total Members

          </p>

          <p className="
            mt-2
            text-3xl
            font-bold
            text-gray-900
          ">

            {members.length}

          </p>

        </div>


        {/* ACTIVE */}

        <div className="
          rounded-2xl
          border
          border-emerald-100
          bg-emerald-50
          p-5
        ">

          <p className="
            text-sm
            font-medium
            text-emerald-700
          ">

            Active Members

          </p>

          <p className="
            mt-2
            text-3xl
            font-bold
            text-emerald-800
          ">

            {activeCount}

          </p>

        </div>


        {/* INACTIVE */}

        <div className="
          rounded-2xl
          border
          border-gray-200
          bg-gray-50
          p-5
        ">

          <p className="
            text-sm
            font-medium
            text-gray-500
          ">

            Inactive Members

          </p>

          <p className="
            mt-2
            text-3xl
            font-bold
            text-gray-700
          ">

            {inactiveCount}

          </p>

        </div>

      </div>


      {/* ======================================
          TEAM LIST
      ====================================== */}

      <div className="
        overflow-hidden
        rounded-2xl
        border
        border-gray-200
        bg-white
        shadow-sm
      ">


        {/* TOOLBAR */}

        <div className="
          flex
          flex-col
          gap-3
          border-b
          border-gray-100
          p-4
          sm:flex-row
          sm:items-center
          sm:justify-between
        ">

          <div>

            <h2 className="
              font-semibold
              text-gray-900
            ">

              Team Members

            </h2>

            <p className="
              mt-0.5
              text-xs
              text-gray-400
            ">

              {filteredMembers.length}
              {" "}
              member
              {filteredMembers.length === 1
                ? ""
                : "s"}

            </p>

          </div>


          <div className="
            relative
            w-full
            sm:w-72
          ">

            <span className="
              pointer-events-none
              absolute
              left-3
              top-1/2
              -translate-y-1/2
              text-gray-400
            ">

              🔍

            </span>

            <input
              value={search}
              onChange={(event) =>
                setSearch(
                  event.target.value
                )
              }
              placeholder="Search members..."
              className="
                w-full
                rounded-xl
                border
                border-gray-200
                py-2.5
                pl-10
                pr-4
                text-sm
                outline-none
                transition
                focus:border-blue-500
                focus:ring-2
                focus:ring-blue-100
              "
            />

          </div>

        </div>


        {/* LOADING */}

        {loading && (

          <div className="p-6">

            <div className="
              animate-pulse
              space-y-4
            ">

              {[1, 2, 3].map(
                item => (

                  <div
                    key={item}
                    className="
                      h-16
                      rounded-xl
                      bg-gray-100
                    "
                  />

                )
              )}

            </div>

          </div>

        )}


        {/* ERROR */}

        {!loading && error && (

          <div className="
            p-8
            text-center
          ">

            <div className="
              mx-auto
              flex
              h-12
              w-12
              items-center
              justify-center
              rounded-full
              bg-red-50
              text-xl
            ">

              ⚠️

            </div>

            <p className="
              mt-3
              text-sm
              font-medium
              text-red-600
            ">

              {error}

            </p>

            <button
              onClick={loadTeam}
              className="
                mt-4
                rounded-lg
                bg-blue-600
                px-4
                py-2
                text-sm
                font-semibold
                text-white
                hover:bg-blue-700
              "
            >

              Try Again

            </button>

          </div>

        )}


        {/* EMPTY */}

        {!loading &&
          !error &&
          filteredMembers.length === 0 && (

            <div className="
              p-12
              text-center
            ">

              <div className="
                mx-auto
                flex
                h-14
                w-14
                items-center
                justify-center
                rounded-full
                bg-gray-100
                text-2xl
              ">

                👥

              </div>

              <h3 className="
                mt-4
                font-semibold
                text-gray-900
              ">

                No team members found

              </h3>

              <p className="
                mt-1
                text-sm
                text-gray-500
              ">

                Add your first team member to get started.

              </p>

            </div>

          )}


        {/* DESKTOP TABLE */}

        {!loading &&
          !error &&
          filteredMembers.length > 0 && (

            <div className="
              hidden
              overflow-x-auto
              md:block
            ">

              <table className="
                w-full
                text-left
              ">

                <thead>

                  <tr className="
                    border-b
                    border-gray-100
                    bg-gray-50
                  ">

                    <th className="
                      px-5
                      py-3
                      text-xs
                      font-semibold
                      uppercase
                      tracking-wider
                      text-gray-500
                    ">

                      Member

                    </th>

                    <th className="
                      px-5
                      py-3
                      text-xs
                      font-semibold
                      uppercase
                      tracking-wider
                      text-gray-500
                    ">

                      Role

                    </th>

                    <th className="
                      px-5
                      py-3
                      text-xs
                      font-semibold
                      uppercase
                      tracking-wider
                      text-gray-500
                    ">

                      Status

                    </th>

                    <th className="
                      px-5
                      py-3
                      text-right
                      text-xs
                      font-semibold
                      uppercase
                      tracking-wider
                      text-gray-500
                    ">

                      Actions

                    </th>

                  </tr>

                </thead>


                <tbody>

                  {filteredMembers.map(
                    member => (

                      <tr
                        key={
                          member.membershipId
                        }
                        className="
                          border-b
                          border-gray-50
                          last:border-0
                          hover:bg-gray-50
                        "
                      >

                        {/* MEMBER */}

                        <td className="
                          px-5
                          py-4
                        ">

                          <div className="
                            flex
                            items-center
                            gap-3
                          ">

                            <div className="
                              flex
                              h-10
                              w-10
                              shrink-0
                              items-center
                              justify-center
                              rounded-full
                              bg-blue-100
                              font-bold
                              text-blue-700
                            ">

                              {member.name
                                ?.charAt(0)
                                .toUpperCase()}

                            </div>


                            <div className="min-w-0">

                              <p className="
                                truncate
                                text-sm
                                font-semibold
                                text-gray-900
                              ">

                                {member.name}

                              </p>

                              <p className="
                                truncate
                                text-xs
                                text-gray-500
                              ">

                                {member.email}

                              </p>

                            </div>

                          </div>

                        </td>


                        {/* ROLE */}

                        <td className="
                          px-5
                          py-4
                        ">

                          <select
                            value={
                              member.role
                            }
                            disabled={
                              actionLoading ===
                              member.membershipId
                            }
                            onChange={event =>
                              handleRoleChange(
                                member,
                                event.target.value
                              )
                            }
                            className="
                              rounded-lg
                              border
                              border-gray-200
                              bg-white
                              px-3
                              py-2
                              text-sm
                              font-medium
                              outline-none
                              focus:border-blue-500
                            "
                          >

                            <option value="OWNER">
                              OWNER
                            </option>

                            <option value="MANAGER">
                              MANAGER
                            </option>

                            <option value="EMPLOYEE">
                              EMPLOYEE
                            </option>

                          </select>

                        </td>


                        {/* STATUS */}

                        <td className="
                          px-5
                          py-4
                        ">

                          <button
                            disabled={
                              actionLoading ===
                              member.membershipId
                            }
                            onClick={() =>
                              handleToggleStatus(
                                member
                              )
                            }
                            className={`
                              rounded-full
                              px-3
                              py-1.5
                              text-xs
                              font-semibold
                              ${
                                member.status ===
                                "ACTIVE"
                                  ? "bg-emerald-50 text-emerald-700"
                                  : "bg-gray-100 text-gray-600"
                              }
                            `}
                          >

                            {member.status}

                          </button>

                        </td>


                        {/* ACTIONS */}

                        <td className="
                          px-5
                          py-4
                          text-right
                        ">

                          <button
                            disabled={
                              actionLoading ===
                              member.membershipId
                            }
                            onClick={() =>
                              confirmDelete(
                                member
                              )
                            }
                            className="
                              rounded-lg
                              px-3
                              py-2
                              text-xs
                              font-semibold
                              text-red-600
                              hover:bg-red-50
                              disabled:opacity-50
                            "
                          >

                            Remove

                          </button>

                        </td>

                      </tr>

                    )
                  )}

                </tbody>

              </table>

            </div>

          )}


        {/* MOBILE LIST */}

        {!loading &&
          !error &&
          filteredMembers.length > 0 && (

            <div className="
              divide-y
              divide-gray-100
              md:hidden
            ">

              {filteredMembers.map(
                member => (

                  <div
                    key={
                      member.membershipId
                    }
                    className="
                      p-4
                    "
                  >

                    <div className="
                      flex
                      items-start
                      justify-between
                      gap-3
                    ">

                      <div className="
                        flex
                        min-w-0
                        items-center
                        gap-3
                      ">

                        <div className="
                          flex
                          h-10
                          w-10
                          shrink-0
                          items-center
                          justify-center
                          rounded-full
                          bg-blue-100
                          font-bold
                          text-blue-700
                        ">

                          {member.name
                            ?.charAt(0)
                            .toUpperCase()}

                        </div>


                        <div className="min-w-0">

                          <p className="
                            truncate
                            text-sm
                            font-semibold
                            text-gray-900
                          ">

                            {member.name}

                          </p>

                          <p className="
                            truncate
                            text-xs
                            text-gray-500
                          ">

                            {member.email}

                          </p>

                        </div>

                      </div>


                      <span className={`
                        shrink-0
                        rounded-full
                        px-2.5
                        py-1
                        text-[11px]
                        font-semibold
                        ${
                          member.status ===
                          "ACTIVE"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-gray-100 text-gray-600"
                        }
                      `}>

                        {member.status}

                      </span>

                    </div>


                    <div className="
                      mt-4
                      flex
                      items-center
                      gap-2
                    ">

                      <select
                        value={
                          member.role
                        }
                        disabled={
                          actionLoading ===
                          member.membershipId
                        }
                        onChange={event =>
                          handleRoleChange(
                            member,
                            event.target.value
                          )
                        }
                        className="
                          flex-1
                          rounded-lg
                          border
                          border-gray-200
                          bg-white
                          px-3
                          py-2
                          text-sm
                          outline-none
                        "
                      >

                        <option value="OWNER">
                          OWNER
                        </option>

                        <option value="MANAGER">
                          MANAGER
                        </option>

                        <option value="EMPLOYEE">
                          EMPLOYEE
                        </option>

                      </select>


                      <button
                        disabled={
                          actionLoading ===
                          member.membershipId
                        }
                        onClick={() =>
                          handleToggleStatus(
                            member
                          )
                        }
                        className="
                          rounded-lg
                          border
                          border-gray-200
                          px-3
                          py-2
                          text-xs
                          font-semibold
                          text-gray-600
                        "
                      >

                        {member.status ===
                        "ACTIVE"
                          ? "Deactivate"
                          : "Activate"}

                      </button>


                      <button
                        disabled={
                          actionLoading ===
                          member.membershipId
                        }
                        onClick={() =>
                          confirmDelete(
                            member
                          )
                        }
                        className="
                          rounded-lg
                          bg-red-50
                          px-3
                          py-2
                          text-xs
                          font-semibold
                          text-red-600
                        "
                      >

                        Remove

                      </button>

                    </div>

                  </div>

                )
              )}

            </div>

          )}

      </div>


      {/* ======================================
          ADD MEMBER MODAL
      ====================================== */}

      {showAddModal && (

        <div className="
          fixed
          inset-0
          z-[100]
          flex
          items-center
          justify-center
          bg-black/40
          p-4
        ">

          <div className="
            max-h-[90vh]
            w-full
            max-w-lg
            overflow-y-auto
            rounded-2xl
            bg-white
            shadow-2xl
          ">


            {/* MODAL HEADER */}

            <div className="
              flex
              items-center
              justify-between
              border-b
              border-gray-100
              px-6
              py-5
            ">

              <div>

                <h2 className="
                  text-lg
                  font-bold
                  text-gray-900
                ">

                  Add Team Member

                </h2>

                <p className="
                  mt-1
                  text-xs
                  text-gray-500
                ">

                  Create a new team member account.

                </p>

              </div>


              <button
                onClick={() =>
                  setShowAddModal(false)
                }
                className="
                  rounded-lg
                  p-2
                  text-gray-400
                  hover:bg-gray-100
                  hover:text-gray-700
                "
              >

                ✕

              </button>

            </div>


            {/* FORM */}

            <form
              onSubmit={
                handleAddMember
              }
              className="
                space-y-4
                p-6
              "
            >

              {/* NAME */}

              <div>

                <label className="
                  mb-1.5
                  block
                  text-sm
                  font-medium
                  text-gray-700
                ">

                  Full Name

                </label>

                <input
                  name="name"
                  value={form.name}
                  onChange={
                    handleChange
                  }
                  required
                  placeholder="Enter full name"
                  className="
                    w-full
                    rounded-xl
                    border
                    border-gray-200
                    px-4
                    py-3
                    text-sm
                    outline-none
                    focus:border-blue-500
                    focus:ring-2
                    focus:ring-blue-100
                  "
                />

              </div>


              {/* EMAIL */}

              <div>

                <label className="
                  mb-1.5
                  block
                  text-sm
                  font-medium
                  text-gray-700
                ">

                  Email

                </label>

                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={
                    handleChange
                  }
                  required
                  placeholder="employee@example.com"
                  className="
                    w-full
                    rounded-xl
                    border
                    border-gray-200
                    px-4
                    py-3
                    text-sm
                    outline-none
                    focus:border-blue-500
                    focus:ring-2
                    focus:ring-blue-100
                  "
                />

              </div>


              {/* PHONE */}

              <div>

                <label className="
                  mb-1.5
                  block
                  text-sm
                  font-medium
                  text-gray-700
                ">

                  Phone

                </label>

                <input
                  name="phone"
                  value={form.phone}
                  onChange={
                    handleChange
                  }
                  placeholder="9876543210"
                  className="
                    w-full
                    rounded-xl
                    border
                    border-gray-200
                    px-4
                    py-3
                    text-sm
                    outline-none
                    focus:border-blue-500
                    focus:ring-2
                    focus:ring-blue-100
                  "
                />

              </div>


              {/* PASSWORD */}

              <div>

                <label className="
                  mb-1.5
                  block
                  text-sm
                  font-medium
                  text-gray-700
                ">

                  Temporary Password

                </label>

                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={
                    handleChange
                  }
                  required
                  minLength={8}
                  placeholder="Minimum 8 characters"
                  className="
                    w-full
                    rounded-xl
                    border
                    border-gray-200
                    px-4
                    py-3
                    text-sm
                    outline-none
                    focus:border-blue-500
                    focus:ring-2
                    focus:ring-blue-100
                  "
                />

              </div>


              {/* ROLE */}

              <div>

                <label className="
                  mb-1.5
                  block
                  text-sm
                  font-medium
                  text-gray-700
                ">

                  Role

                </label>

                <select
                  name="role"
                  value={form.role}
                  onChange={
                    handleChange
                  }
                  className="
                    w-full
                    rounded-xl
                    border
                    border-gray-200
                    bg-white
                    px-4
                    py-3
                    text-sm
                    outline-none
                    focus:border-blue-500
                    focus:ring-2
                    focus:ring-blue-100
                  "
                >

                  <option value="EMPLOYEE">
                    Employee
                  </option>

                  <option value="MANAGER">
                    Manager
                  </option>

                  <option value="OWNER">
                    Owner
                  </option>

                </select>

              </div>


              {/* ACTIONS */}

              <div className="
                flex
                justify-end
                gap-3
                pt-3
              ">

                <button
                  type="button"
                  onClick={() =>
                    setShowAddModal(false)
                  }
                  className="
                    rounded-xl
                    border
                    border-gray-200
                    px-5
                    py-3
                    text-sm
                    font-semibold
                    text-gray-600
                    hover:bg-gray-50
                  "
                >

                  Cancel

                </button>


                <button
                  type="submit"
                  disabled={saving}
                  className="
                    rounded-xl
                    bg-blue-600
                    px-5
                    py-3
                    text-sm
                    font-semibold
                    text-white
                    hover:bg-blue-700
                    disabled:cursor-not-allowed
                    disabled:opacity-50
                  "
                >

                  {saving
                    ? "Adding..."
                    : "Add Member"}

                </button>

              </div>

            </form>

          </div>

        </div>

      )}


      {/* ======================================
          DELETE MODAL
      ====================================== */}

      {showDeleteModal &&
        selectedMember && (

          <div className="
            fixed
            inset-0
            z-[110]
            flex
            items-center
            justify-center
            bg-black/40
            p-4
          ">

            <div className="
              w-full
              max-w-md
              rounded-2xl
              bg-white
              p-6
              shadow-2xl
            ">

              <div className="
                flex
                h-12
                w-12
                items-center
                justify-center
                rounded-full
                bg-red-50
                text-xl
              ">

                ⚠️

              </div>


              <h2 className="
                mt-4
                text-lg
                font-bold
                text-gray-900
              ">

                Remove team member?

              </h2>


              <p className="
                mt-2
                text-sm
                leading-6
                text-gray-500
              ">

                Are you sure you want to remove{" "}

                <span className="
                  font-semibold
                  text-gray-800
                ">

                  {selectedMember.name}

                </span>

                {" "}from your company?

              </p>


              <div className="
                mt-6
                flex
                justify-end
                gap-3
              ">

                <button
                  onClick={() => {

                    setShowDeleteModal(
                      false
                    );

                    setSelectedMember(
                      null
                    );

                  }}
                  className="
                    rounded-xl
                    border
                    border-gray-200
                    px-5
                    py-2.5
                    text-sm
                    font-semibold
                    text-gray-600
                    hover:bg-gray-50
                  "
                >

                  Cancel

                </button>


                <button
                  onClick={
                    handleDelete
                  }
                  disabled={
                    actionLoading ===
                    selectedMember.membershipId
                  }
                  className="
                    rounded-xl
                    bg-red-600
                    px-5
                    py-2.5
                    text-sm
                    font-semibold
                    text-white
                    hover:bg-red-700
                    disabled:opacity-50
                  "
                >

                  {actionLoading ===
                  selectedMember.membershipId
                    ? "Removing..."
                    : "Remove"}

                </button>

              </div>

            </div>

          </div>

        )}

    </div>

  );
}