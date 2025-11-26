/* global QUnit */
QUnit.config.autostart = false;

sap.ui.require(["shipcorepro/test/integration/AllJourneys"
], function () {
	QUnit.start();
});
