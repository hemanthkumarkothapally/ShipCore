sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "shipcorepro/controller/BaseController",
    'sap/m/p13n/Engine',
    'sap/m/p13n/SelectionController',
	'sap/m/p13n/SortController',
	'sap/m/p13n/GroupController',
	'sap/m/p13n/MetadataHelper',
	'sap/ui/model/Sorter',
	'sap/ui/core/library',
	'sap/m/table/ColumnWidthController',
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator"


], (Controller, BaseController,Engine, SelectionController, SortController, GroupController, MetadataHelper, Sorter, CoreLibrary, ColumnWidthController, Filter, FilterOperator) => {
    "use strict";

    return BaseController.extend("shipcorepro.controller.GlobalTrackandTrace", {
        onInit() {
            this.getView().byId("gttTable").setBusy(true);
            if (!this._TrackingDetailsDialog) {
                this._TrackingDetailsDialog = this.loadFragments("shipcorepro.fragments.TrackingDetails")
            }
            this.getRouter().getRoute("GlobalTrackandTrace").attachPatternMatched(this._onRouterGlobalTrackandTraceMatched, this);

        },
        _onRouterGlobalTrackandTraceMatched: function () {
            this.SelectedId;
            const sUrl = "https://shipv2_xcservices.cfapps.eu10-004.hana.ondemand.com/formOperations/saptrack";
            this.sToken = this.getOwnerComponent().getModel("loginModel").getProperty("/token");
            fetch(sUrl, {
                method: "GET",
                headers: {
                    "X-Token": this.sToken,
                    "Content-Type": "application/json"
                }
            })
                .then(response => response.json())
                .then(data => {
                    var oModelData = {
                        Fetched: data, // 'data' here refers to the array from your fetch
                        logs: [],
                        selecteddata: {}
                    };
                    var oModel = new sap.ui.model.json.JSONModel(oModelData);
                    this.getView().setModel(oModel, "GlobalTrackandTraceModel");
                    console.log("GlobalTrackandTraces:", data);
                    this.getView().byId("gttTable").setBusy(false);
                })
                .catch(err => {
                    console.error("API error:", err);
                });
                this._registerForP13n();

        },
        onselecttabBar:function(oEvent){
            let sKey=oEvent.getParameter("selectedKey");
                
                if(sKey==="Logs"){
            this.onLoadLogsPress();}

        },
        
		_getKey: function (oControl) {

			return oControl.data("p13nKey");
		},
        _registerForP13n: function () {
    var oTable = this.byId("gttTable"); // your table id

    // create metadata helper matching your table's app:p13nKey values and binding paths
    this.oMetadataHelper = new MetadataHelper([
        { key: "Actions_col", label: "Actions" }, // action column (no data path)
        { key: "Id_col", label: "Id", path: "id" },
        { key: "shipperId_col", label: "Shipper Id", path: "details/shipper/shipperLBNID" },
        { key: "carrierId_col", label: "Carrier Id", path: "details/carrier/carrierLBNID" },
        { key: "Date_col", label: "Date", path: "details/creationDateTimeUTC" },
        { key: "OrderId_col", label: "Order Id", path: "details/shipment/orderId" },
        { key: "TransportationMode_col", label: "Transportation Mode", path: "details/shipment/transportationMode" },
        { key: "TransportMeansStandardCode_col", label: "Transport Means Standard Code", path: "details/shipment/transportMeans/transportMeansStandardCode" },
        { key: "TrackedObjects_col", label: "Tracked Objects", path: "details/shipment/transportMeans/trackedObjects" },
        { key: "DangerousGoodsIndicator_col", label: "Dangerous Goods Indicator", path: "details/shipment/dangerousGoodsIndicator" },
        { key: "Incoterm_col", label: "Incoterm", path: "details/shipment/incoterm" },
        { key: "IncotermLocation_col", label: "Incoterm Location", path: "details/shipment/incotermLocation" },
        { key: "WeightValue_col", label: "Weight Value", path: "details/shipment/cargoGrossWeightTotalQuantity/value" },
        { key: "WeightUnit_col", label: "Weight Unit", path: "details/shipment/cargoGrossWeightTotalQuantity/unit" },
        { key: "VolumeValue_col", label: "Volume Value", path: "details/shipment/cargoGrossVolumeTotalQuantity/value" },
        { key: "VolumeUnit_col", label: "Volume Unit", path: "details/shipment/cargoGrossVolumeTotalQuantity/unit" },
        { key: "CarrierReferenceDocument_col", label: "Carrier Reference Document", path: "details/shipment/carrierReferenceDocument" },
        { key: "ShippingType_col", label: "Shipping Type", path: "details/shipment/shippingType" },
        { key: "DocumentReference_col", label: "Document Reference", path: "details/shipment/documentReference" },
        { key: "Stops_col", label: "Stops", path: "details/shipment/stops" },
        { key: "TechnicalId_col", label: "Technical Id", path: "details/technicalId" },
        { key: "Tracking#_col", label: "Tracking#", path: "details/XTRACKINGNO" },
        { key: "Carrier_col", label: "Carrier", path: "details/Carrier" },
        { key: "Status_col", label: "Status", path: "details/CarrierStatus" }, // status shown as CarrierStatus in your table
        { key: "LBNStatus_col", label: "L B N Status", path: "details/LBNStatus" },
        { key: "Tracking Events_col", label: "Tracking Events", path: "details/trackingEvents" },
        // keep any additional columns you might want to expose in personalization
        { key: "Items_col", label: "Items Count", path: "details/Items" },
        { key: "Packages_col", label: "Packages Count", path: "details/Packages" },
        { key: "CarrierReferenceDocument_col2", label: "Shipping Charges", path: "details/shippingCharges" },
        { key: "ShippingDocuments_col", label: "Shipping Documents", path: "details/shippingDocuments" }
    ]);

    // register the table with the personalization Engine
    Engine.getInstance().register(oTable, {
        helper: this.oMetadataHelper,
        controller: {
            Columns: new SelectionController({
                targetAggregation: "columns",
                control: oTable
            }),
            Sorter: new SortController({
                control: oTable
            }),
            Groups: new GroupController({
                control: oTable
            })
        }
    });

    // attach to engine state change to react to user changes (show/hide/ordering)
    Engine.getInstance().attachStateChange(this.handleStateChange, this);
},
handleStateChange: function (oEvt) {

			const oTable = this.byId("gttTable");
			const oState = oEvt.getParameter("state");

			if (!oState) {
				return;
			}

			oTable.getColumns().forEach(function (oColumn) {

				const sKey = this._getKey(oColumn);
				oColumn.setVisible(false);
				oColumn.setSortOrder(CoreLibrary.SortOrder.None);
			}.bind(this));

			oState.Columns.forEach(function (oProp, iIndex) {
				const oCol = this.byId("gttTable").getColumns().find((oColumn) => oColumn.data("p13nKey") === oProp.key);
				oCol.setVisible(true);

				oTable.removeColumn(oCol);
				oTable.insertColumn(oCol, iIndex);
			}.bind(this));

			const aSorter = [];
			oState.Sorter.forEach(function (oSorter) {
				const oColumn = this.byId("gttTable").getColumns().find((oColumn) => oColumn.data("p13nKey") === oSorter.key);
				/** @deprecated As of version 1.120 */
				oColumn.setSorted(true);
				oColumn.setSortOrder(oSorter.descending ? CoreLibrary.SortOrder.Descending : CoreLibrary.SortOrder.Ascending);
				aSorter.push(new Sorter(this.oMetadataHelper.getProperty(oSorter.key).path, oSorter.descending));
			}.bind(this));
			oTable.getBinding("rows").sort(aSorter);
		},
        normalizeCarrier: function (carrier) {
            if (!carrier) return "";
            let Uppercarrier = carrier.replace(/\s+/g, "").toUpperCase();
            var oHBox = this.byId("idCarrierTag");
            if (oHBox) {
                if (carrier) {

                    oHBox.addStyleClass(Uppercarrier);
                }
            }
            return Uppercarrier;
        },
        normalizeCarrierStatus: function (CarrierStatus) {
            if (CarrierStatus === "DELIVERED") {
                return 'Success'
            } else if (CarrierStatus === "READY FOR PICKUP") {
                return 'Information'
            }
        },
        formatCarrierStatus: function (status) {
            if(status){
            if (status.toUpperCase() === 'UPS') return "Warning";
            else if (status.toUpperCase() === 'FEDEX') return "Information";
            else if (status.toUpperCase() === "RL") return "Success";}
            else return "None";

        },
        formatCarrierRefs: function (aRefs) {
            if (!aRefs) { return ""; }
            if (Array.isArray(aRefs)) {
                return aRefs.map(function (o) {
                    return o.referenceId || o.ref || o.name || JSON.stringify(o);
                }).join(", ");
            }
            if (typeof aRefs === "object") {
                return aRefs.referenceId || JSON.stringify(aRefs);
            }
            return String(aRefs);
        },
        getEventNumber: function(aEvents, oCurrentEvent) {
    if (aEvents && oCurrentEvent) {
        var iIndex = aEvents.indexOf(oCurrentEvent);
        return "Event #" + (iIndex + 1);
    }
    return "Event #";
},
        onViewTrackingDetails: function (oEvent) {

            var oButton = oEvent.getSource();
            var oBindingContext = oButton.getBindingContext("GlobalTrackandTraceModel"); // Specify the model name

            if (oBindingContext) {
                var oRowData = oBindingContext.getObject().details.trackingEvents;
                this.SelectedId = oBindingContext.getObject().id;
                this.getView().getModel("GlobalTrackandTraceModel").setProperty("/selecteddata", oBindingContext.getObject().details);
                this.getView().getModel("GlobalTrackandTraceModel").setProperty("/SelectedTrakingEvents", oRowData);
                console.log(
                    this.getView().getModel("GlobalTrackandTraceModel").getData());
            } else {
                console.warn("Could not retrieve binding context for the pressed button.");
            }
            if (!this._TrackingDetailsDialog) {
                this._TrackingDetailsDialog = this.loadFragments("shipcorepro.fragments.TrackingDetails")
            }
            this._TrackingDetailsDialog.then(function (oDialog) {
                oDialog.open();
                
            }); 

        },
        onCancelPress: function () {
            this._TrackingDetailsDialog.then(function (oDialog) {
                oDialog.close();
            });
        },
        onCancelTrackingFilterPress: function () {
            this._TrackingDetailsFilterDialog.then(function (oDialog) {
                oDialog.close();
            });
        },
        onTrackingDetailsFilterpress:function(){
            if (!this._TrackingDetailsFilterDialog) {
                this._TrackingDetailsFilterDialog = this.loadFragments("shipcorepro.fragments.TrackingDetailsFilter")
            }
            this._TrackingDetailsFilterDialog.then(function (oDialog) {
                oDialog.open();
            }); 
        },
        onLoadLogsPress: function () {
            const sUrl = "https://shipv2_xcservices.cfapps.eu10-004.hana.ondemand.com/logs/SAPTrack/" + this.SelectedId;            fetch(sUrl, {
                method: "GET",
                headers: {
                    "X-Token": this.sToken,
                    "Content-Type": "application/json"
                }
            })
                .then(response => response.json())
                .then(data => {
                    this.getView().getModel("GlobalTrackandTraceModel").setProperty("/logs", data);
                    console.log("logs:", data);
                })
                .catch(err => {
                    console.error("API error:", err);
                });
        },
        openPersoDialogPress: function (oEvt) {

			const oTable = this.byId("gttTable");

			Engine.getInstance().show(oTable, ["Columns", "Sorter"], {
				contentHeight: "35rem",
				contentWidth: "32rem",
				source: oEvt.getSource()
			});
		},
    });
});