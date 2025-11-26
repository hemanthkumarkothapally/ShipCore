sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "shipcorepro/controller/BaseController"
], (Controller, BaseController) => {
  "use strict";

  return BaseController.extend("shipcorepro.controller.App", {
    async onInit() {
      let params = {
        "login": "venkat",
        "password": "rvs@Pc01"
      }
      const response = await fetch("https://shipv2_xcservicesv2.cfapps.eu10-004.hana.ondemand.com/User", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(params)
      });

      const data = await response.json();
      this.getOwnerComponent().getModel("loginModel").setProperty("/token",data.key)
      console.log("Response:", data.key);
      this.byId("headertab").setSelectedKey("FreightSubcontracting");
      this.getOwnerComponent().getRouter().navTo("FreightSubcontracting");

    },
    onItemSelect: function (oEvent) {
      const oItem = oEvent.getParameter("item");
      const sKey = oItem.getKey();
      this.getOwnerComponent().getRouter().navTo(sKey);
      this.byId("headertab").setSelectedKey(sKey);
    }

  });
});