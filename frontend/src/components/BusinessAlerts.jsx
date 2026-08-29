import {
  useEffect,
  useState
} from "react";

import {
  Link
} from "react-router-dom";

import {
  getBusinessAlerts
} from "../services/companyService";


export default function BusinessAlerts({
  companyId
}) {

  const [
    alerts,
    setAlerts
  ] = useState([]);

  const [
    loading,
    setLoading
  ] = useState(true);


  useEffect(() => {

    loadAlerts();

  }, [companyId]);


  const loadAlerts = async () => {

    try {

      setLoading(true);

      const data =
        await getBusinessAlerts(
          companyId
        );

      setAlerts(
        data || []
      );

    } catch (error) {

      console.error(
        "Failed to load business alerts:",
        error
      );

      setAlerts([]);

    } finally {

      setLoading(false);

    }

  };


  const getAlertConfig = (
    type
  ) => {

    switch (type) {

      case "OVERDUE_INVOICE":

        return {
          icon: "🔴",
          bg: "bg-red-50",
          border: "border-red-100",
          text: "text-red-700",
          link: "/invoices"
        };


      case "LOW_STOCK":

        return {
          icon: "🟠",
          bg: "bg-orange-50",
          border: "border-orange-100",
          text: "text-orange-700",
          link: "/inventory"
        };


      case "OUTSTANDING":

        return {
          icon: "🟠",
          bg: "bg-amber-50",
          border: "border-amber-100",
          text: "text-amber-700",
          link: "/invoices"
        };


      case "DUE_THIS_WEEK":

        return {
          icon: "🔵",
          bg: "bg-blue-50",
          border: "border-blue-100",
          text: "text-blue-700",
          link: "/invoices"
        };


      case "PAYMENT_RECEIVED":

        return {
          icon: "🟢",
          bg: "bg-emerald-50",
          border: "border-emerald-100",
          text: "text-emerald-700",
          link: "/payments"
        };


      default:

        return {
          icon: "🔔",
          bg: "bg-slate-50",
          border: "border-slate-100",
          text: "text-slate-700",
          link: "#"
        };
    }

  };


  if (loading) {

    return (

      <section className="
        rounded-2xl
        border
        border-slate-200
        bg-white
        p-6
        shadow-sm
      ">

        <div className="
          flex
          items-center
          justify-between
        ">

          <div>

            <div className="
              h-5
              w-36
              animate-pulse
              rounded
              bg-slate-200
            />

            <div className="
              mt-2
              h-3
              w-52
              animate-pulse
              rounded
              bg-slate-100
            />

          </div>

        </div>


        <div className="
          mt-6
          space-y-3
        ">

          {[1, 2, 3].map(
            item => (

              <div
                key={item}
                className="
                  h-16
                  animate-pulse
                  rounded-xl
                  bg-slate-100
                "
              />

            )
          )}

        </div>

      </section>

    );
  }


  return (

    <section className="
      rounded-2xl
      border
      border-slate-200
      bg-white
      p-6
      shadow-sm
    ">


      {/* HEADER */}

      <div className="
        flex
        items-start
        justify-between
      ">

        <div>

          <div className="
            flex
            items-center
            gap-2
          ">

            <span className="text-xl">
              🔔
            </span>

            <h2 className="
              text-lg
              font-bold
              text-slate-900
            ">

              Business Alerts

            </h2>

          </div>


          <p className="
            mt-1
            text-sm
            text-slate-400
          ">

            Things that need your attention

          </p>

        </div>


        {alerts.length > 0 && (

          <span className="
            rounded-full
            bg-red-50
            px-3
            py-1
            text-xs
            font-semibold
            text-red-600
          ">

            {alerts.length} alert
            {alerts.length !== 1
              ? "s"
              : ""}

          </span>

        )}

      </div>


      {/* ALERT LIST */}

      <div className="
        mt-6
        space-y-3
      ">


        {alerts.length === 0 ? (

          <div className="
            rounded-xl
            border
            border-emerald-100
            bg-emerald-50
            p-5
            text-center
          ">

            <div className="text-2xl">
              🎉
            </div>

            <p className="
              mt-2
              font-semibold
              text-emerald-700
            ">

              Everything looks good

            </p>

            <p className="
              mt-1
              text-xs
              text-emerald-600
            ">

              No business alerts require
              your attention right now.

            </p>

          </div>

        ) : (

          alerts.map(
            (alert, index) => {

              const config =
                getAlertConfig(
                  alert.type
                );


              return (

                <Link
                  key={`${alert.type}-${index}`}
                  to={config.link}
                  className={`
                    group
                    flex
                    items-center
                    justify-between
                    rounded-xl
                    border
                    p-4
                    transition
                    hover:-translate-y-0.5
                    hover:shadow-sm
                    ${config.bg}
                    ${config.border}
                  `}
                >


                  <div className="
                    flex
                    min-w-0
                    items-center
                    gap-3
                  ">


                    <span className="
                      shrink-0
                      text-lg
                    ">

                      {config.icon}

                    </span>


                    <div className="
                      min-w-0
                    ">

                      <p
                        className={`
                          text-sm
                          font-semibold
                          ${config.text}
                        `}
                      >

                        {alert.message}

                      </p>


                      {alert.amount && (

                        <p className="
                          mt-1
                          text-xs
                          font-bold
                          text-slate-700
                        ">

                          ₹
                          {Number(
                            alert.amount
                          ).toLocaleString(
                            "en-IN"
                          )}

                        </p>

                      )}


                      {alert.customerName && (

                        <p className="
                          mt-1
                          text-xs
                          text-slate-500
                        ">

                          {alert.customerName}

                          {alert.referenceNumber
                            ? ` · ${alert.referenceNumber}`
                            : ""}

                        </p>

                      )}

                    </div>

                  </div>


                  <span className="
                    ml-3
                    shrink-0
                    text-slate-400
                    transition
                    group-hover:translate-x-1
                    group-hover:text-slate-700
                  ">

                    →

                  </span>

                </Link>

              );

            }
          )

        )}

      </div>

    </section>

  );
}