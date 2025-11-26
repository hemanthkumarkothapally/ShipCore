sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/ui/core/Fragment"
], function (Controller, JSONModel, MessageToast, MessageBox, Fragment) {
    "use strict";

    return Controller.extend("shipcorepro.controller.BaseController", {


        /**
        * Convenience method for accessing the controrls
        * @param {string} sId - ID of the Control
        * @returns sap.ui.core.Control
        */
        // byId: function(sId) {
        //     return this.getView().byId(sId);
        // },

        /**
         * Convenience method for accessing the router in every controller of the application.
         * @public
         * @returns {sap.ui.core.routing.Router} the router for this component
         */
        getRouter: function () {
            return this.getOwnerComponent().getRouter();
        },

        /**
         * Convenience method for getting the view model by name in every controller of the application.
         * @public
         * @param {string} sName the model name
         * @returns {sap.ui.model.Model} the model instance
         */
        getModel: function (sName) {
            return this.getView().getModel(sName);
        },

        /**
         * Convenience method for setting the view model in every controller of the application.
         * @public
         * @param {sap.ui.model.Model} oModel the model instance
         * @param {string} sName the model name
         * @returns {sap.ui.mvc.View} the view instance
         */
        setModel: function (oModel, sName) {
            return this.getView().setModel(oModel, sName);
        },

        /**
         * Convenience method for getting the resource bundle.
         * @public
         * @returns {sap.ui.model.resource.ResourceModel} the resourceModel of the component
         */
        getResourceBundle: function () {
            return this.getOwnerComponent().getModel("i18n").getResourceBundle();
        },
        loadFragments: function (sPath) {
            let oView = this.getView();
            return Fragment.load({
                id: oView.getId(),
                name: sPath,
                controller: this
            }).then(function (oDialog) {
                oView.addDependent(oDialog);
                return oDialog;
            });
        },
        onCancelPress: function (oDialogId) {
            this.byId(oDialogId).close();
        },
        onSavePress: function (sMessage, oDialogId) {
            this.onCancelPress(oDialogId)
            MessageBox.success(sMessage + " Saved Sucessfully");
        },
        onShowpress: function (sMessage) {
            MessageBox.success(sMessage);
        },
        backendCall: function (path) {
            return new Promise((resolve, reject) => {

                const sUrl = `https://shipv2_xcservices.cfapps.eu10-004.hana.ondemand.com/formOperations/${path}`;

                // Make sure token is ONE LINE and inside normal quotes
                const sToken = this.getOwnerComponent().getModel("loginModel").getProperty("/token");

                fetch(sUrl, {
                    method: "GET",
                    headers: {
                        "X-Token": sToken,
                        "Content-Type": "application/json"
                    }
                })
                    .then(res => {
                        if (!res.ok) reject(new Error("HTTP Error: " + res.status));
                        return res.json();
                    })
                    .then(resolve)
                    .catch(reject);

            });
        }

    });
});