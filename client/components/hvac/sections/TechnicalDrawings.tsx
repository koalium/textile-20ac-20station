import React, { useState, useMemo } from "react";
import { Block } from "../shared/Block";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  DocumentTextIcon,
  DocumentChartBarIcon,
  CubeIcon,
  BuildingOffice2Icon,
  CogIcon,
  MagnifyingGlassPlusIcon,
  PrinterIcon,
  ArrowDownTrayIcon,
  ViewColumnsIcon,
  Square3Stack3DIcon,
  RectangleStackIcon,
  PencilSquareIcon,
  InformationCircleIcon,
  MapIcon,
} from "@heroicons/react/24/outline";
import {
  technicalDrawings,
  drawingReferences,
  type TechnicalDrawing,
} from "@/data/technicalDrawings";

interface DrawingViewerProps {
  drawing: TechnicalDrawing;
}

const DrawingViewer: React.FC<DrawingViewerProps> = ({ drawing }) => {
  const [selectedSection, setSelectedSection] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);

  return (
    <div className="space-y-6">
      {/* Drawing Header */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-200">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-xl font-bold text-gray-900">{drawing.title}</h3>
            <p className="text-gray-600">{drawing.description}</p>
          </div>
          <div className="text-right">
            <Badge variant="outline" className="mb-2">
              {drawing.scale}
            </Badge>
            <div className="text-sm text-gray-600">
              <div>Drawing: {drawing.dwgNumber}</div>
              <div>Sheet: {drawing.sheet}</div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm">
            <MagnifyingGlassPlusIcon className="w-4 h-4 mr-2" />
            Zoom In
          </Button>
          <Button variant="outline" size="sm">
            <PrinterIcon className="w-4 h-4 mr-2" />
            Print
          </Button>
          <Button variant="outline" size="sm">
            <ArrowDownTrayIcon className="w-4 h-4 mr-2" />
            Download PDF
          </Button>
        </div>
      </div>

      {/* Drawing Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          {/* Main Drawing Area */}
          <Card className="h-96">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ViewColumnsIcon className="w-5 h-5" />
                Technical Drawing Viewer
              </CardTitle>
            </CardHeader>
            <CardContent className="h-full">
              <div className="w-full h-full bg-gradient-to-br from-gray-50 to-slate-100 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center">
                <div className="text-center">
                  <DocumentTextIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h4 className="text-lg font-semibold text-gray-700 mb-2">
                    {drawing.title}
                  </h4>
                  <p className="text-gray-500 mb-4">
                    Interactive drawing viewer
                  </p>
                  <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
                    <div>Scale: {drawing.scale}</div>
                    <div>Sheet: {drawing.sheet}</div>
                    <div>Sections: {drawing.sections.length}</div>
                    <div>Components: {drawing.bomItems.length}</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          {/* Section Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Square3Stack3DIcon className="w-5 h-5" />
                Drawing Sections
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {drawing.sections.map((section) => (
                <div
                  key={section.id}
                  className={`p-3 rounded-lg border cursor-pointer transition-all duration-200 ${
                    selectedSection === section.id
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                  }`}
                  onClick={() =>
                    setSelectedSection(
                      selectedSection === section.id ? null : section.id,
                    )
                  }
                >
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold text-gray-900">
                      {section.name}
                    </h4>
                    <Badge variant="outline" className="text-xs">
                      {section.scale}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">
                    {section.description}
                  </p>
                  <div className="text-xs text-gray-500">
                    Section: {section.sectionMarker} • {section.details.length}{" "}
                    details
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Section Details */}
          {selectedSection && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Section Details</CardTitle>
              </CardHeader>
              <CardContent>
                {drawing.sections
                  .find((s) => s.id === selectedSection)
                  ?.details.map((detail) => (
                    <div
                      key={detail.id}
                      className="space-y-2 p-3 bg-gray-50 rounded-lg mb-3"
                    >
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">
                          {detail.marker}
                        </Badge>
                        <span className="font-medium text-sm">
                          {detail.description}
                        </span>
                      </div>
                      <div className="text-xs text-gray-600">
                        <div>Dimensions: {detail.dimensions}</div>
                        {detail.material && (
                          <div>Material: {detail.material}</div>
                        )}
                        {detail.notes && <div>Notes: {detail.notes}</div>}
                      </div>
                    </div>
                  ))}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export function TechnicalDrawings() {
  const [activeTab, setActiveTab] = useState("main-assembly");
  const [selectedDrawing, setSelectedDrawing] = useState<TechnicalDrawing>(
    technicalDrawings[0],
  );

  // System overview data
  const systemOverview = {
    totalDrawings: technicalDrawings.length,
    totalSections: technicalDrawings.reduce(
      (sum, drawing) => sum + drawing.sections.length,
      0,
    ),
    acUnits: 4,
    mainComponents: ["AC-01", "AC-02", "AC-03", "AC-04", "Fiber Store"],
  };

  return (
    <div className="space-y-8">
      {/* Enhanced page header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 p-8 text-white shadow-2xl">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-32 translate-x-32"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-full translate-y-16 -translate-x-16"></div>

        <div className="relative z-10 flex items-center gap-6">
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm border border-white/30">
            <DocumentTextIcon className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-4xl font-bold tracking-tight mb-2">
              Technical Drawings
            </h1>
            <p className="text-xl text-blue-100 font-medium">
              Comprehensive HVAC system drawings and technical documentation
            </p>
            <div className="mt-4 flex items-center gap-4 text-sm text-blue-100">
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span>Drawing Set: 10368-AC System Building</span>
              </div>
              <div className="w-px h-4 bg-white/30"></div>
              <span>20 Sheets Complete</span>
            </div>
          </div>
        </div>
      </div>

      {/* System Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center">
                <DocumentTextIcon className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="text-2xl font-bold text-blue-600">
                  {systemOverview.totalDrawings}
                </div>
                <div className="text-sm text-blue-500">Technical Drawings</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-500 rounded-xl flex items-center justify-center">
                <RectangleStackIcon className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="text-2xl font-bold text-green-600">
                  {systemOverview.totalSections}
                </div>
                <div className="text-sm text-green-500">Drawing Sections</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-50 to-amber-50 border-orange-200">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center">
                <BuildingOffice2Icon className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="text-2xl font-bold text-orange-600">
                  {systemOverview.acUnits}
                </div>
                <div className="text-sm text-orange-500">AC Unit Stations</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-500 rounded-xl flex items-center justify-center">
                <CubeIcon className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="text-2xl font-bold text-purple-600">
                  Complete
                </div>
                <div className="text-sm text-purple-500">System Design</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Technical Drawings Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="main-assembly">Main Assembly</TabsTrigger>
          <TabsTrigger value="duct-systems">Duct Systems</TabsTrigger>
          <TabsTrigger value="ac-units">AC Unit Details</TabsTrigger>
          <TabsTrigger value="specifications">Specifications</TabsTrigger>
        </TabsList>

        {/* Main Assembly Tab */}
        <TabsContent value="main-assembly" className="space-y-6">
          <Block
            title="Hall Main Assembly"
            defaultExpanded
            gradient="from-blue-50 via-indigo-50 to-purple-50"
            icon={BuildingOffice2Icon}
          >
            <DrawingViewer drawing={technicalDrawings[0]} />
          </Block>
        </TabsContent>

        {/* Duct Systems Tab */}
        <TabsContent value="duct-systems" className="space-y-6">
          <Block
            title="Ductwork Distribution System"
            defaultExpanded
            gradient="from-green-50 via-emerald-50 to-teal-50"
            icon={MapIcon}
          >
            <div className="space-y-6">
              <Alert>
                <InformationCircleIcon className="w-4 h-4" />
                <AlertDescription>
                  Upper ductwork distribution system with typical arrangements
                  for zones 1-16. Features both circular and rectangular duct
                  configurations for optimal air distribution.
                </AlertDescription>
              </Alert>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <CogIcon className="w-5 h-5" />
                      Supply Ductwork
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-3">
                      <h4 className="font-semibold">Circular Duct Sizes</h4>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div className="flex justify-between">
                          <span>Ø1400mm:</span>
                          <span className="font-medium">Main trunk</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Ø1250mm:</span>
                          <span className="font-medium">Primary branch</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Ø1100mm:</span>
                          <span className="font-medium">Secondary</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Ø1000mm:</span>
                          <span className="font-medium">Distribution</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Ø900mm:</span>
                          <span className="font-medium">Zone feed</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Ø750mm:</span>
                          <span className="font-medium">Terminal</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <RectangleStackIcon className="w-5 h-5" />
                      Return Ductwork
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-3">
                      <h4 className="font-semibold">Rectangular Sections</h4>
                      <div className="space-y-2 text-sm">
                        <div className="p-2 bg-gray-50 rounded">
                          <div className="font-medium">Main Return:</div>
                          <div className="text-gray-600">
                            9750 × 15524 × 8500 mm
                          </div>
                        </div>
                        <div className="p-2 bg-gray-50 rounded">
                          <div className="font-medium">Branch Returns:</div>
                          <div className="text-gray-600">
                            Various sizes per zone
                          </div>
                        </div>
                        <div className="p-2 bg-gray-50 rounded">
                          <div className="font-medium">Material:</div>
                          <div className="text-gray-600">Galvanized steel</div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </Block>
        </TabsContent>

        {/* AC Units Tab */}
        <TabsContent value="ac-units" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {systemOverview.mainComponents.slice(0, 4).map((unit, index) => (
              <Card key={unit}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CogIcon className="w-5 h-5" />
                    {unit} - Air Conditioning Unit {index + 1}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Dimensions:</span>
                      <div className="font-semibold">
                        {index < 2 ? "24000×10300×8485" : "22200×10300×8525"} mm
                      </div>
                    </div>
                    <div>
                      <span className="text-gray-600">Configuration:</span>
                      <div className="font-semibold">
                        {index === 2 ? "Mirrored" : "Standard"}
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-2">
                    <h4 className="font-semibold">Key Components</h4>
                    <div className="grid grid-cols-1 gap-1 text-sm">
                      <div className="flex justify-between">
                        <span>Centrifugal fans:</span>
                        <span className="font-medium">4 units</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Dampers:</span>
                        <span className="font-medium">3 sets</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Air baffles:</span>
                        <span className="font-medium">2 sets</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Control system:</span>
                        <span className="font-medium">Integrated</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Specifications Tab */}
        <TabsContent value="specifications" className="space-y-6">
          <Block
            title="Technical Specifications & Standards"
            defaultExpanded
            gradient="from-purple-50 via-pink-50 to-rose-50"
            icon={DocumentChartBarIcon}
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Drawing Standards</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <span className="text-gray-600">Drawing Number:</span>
                        <div className="font-semibold">
                          10368-AC System Building
                        </div>
                      </div>
                      <div>
                        <span className="text-gray-600">Sheet Count:</span>
                        <div className="font-semibold">1 of 20</div>
                      </div>
                      <div>
                        <span className="text-gray-600">Scale:</span>
                        <div className="font-semibold">1:100 to 1:400</div>
                      </div>
                      <div>
                        <span className="text-gray-600">Units:</span>
                        <div className="font-semibold">Millimeters</div>
                      </div>
                    </div>

                    <Separator />

                    <div>
                      <h4 className="font-semibold mb-2">Design Team</h4>
                      <div className="space-y-1 text-sm">
                        <div>Drawn: A.Jokar - 1400.05.10</div>
                        <div>Checked: E.Beygi - 1400.05.10</div>
                        <div>Approved: D.Dehghani - 1400.05.10</div>
                        <div>QC: H.Mohajeri - 1400.05.10</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Material Specifications</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div>
                      <h4 className="font-semibold mb-2">
                        Construction Materials
                      </h4>
                      <div className="space-y-2 text-sm">
                        <div className="p-2 bg-gray-50 rounded">
                          <div className="font-medium">Ductwork:</div>
                          <div className="text-gray-600">
                            Galvanized steel, various gauges
                          </div>
                        </div>
                        <div className="p-2 bg-gray-50 rounded">
                          <div className="font-medium">Structural:</div>
                          <div className="text-gray-600">
                            Steel frame construction
                          </div>
                        </div>
                        <div className="p-2 bg-gray-50 rounded">
                          <div className="font-medium">Insulation:</div>
                          <div className="text-gray-600">
                            Thermal insulation system
                          </div>
                        </div>
                      </div>
                    </div>

                    <Separator />

                    <div>
                      <h4 className="font-semibold mb-2">Quality Standards</h4>
                      <div className="space-y-1 text-sm text-gray-600">
                        <div>• All dimensions in millimeters</div>
                        <div>• Deburr and break sharp edges</div>
                        <div>• Do not scale drawing</div>
                        <div>• Revision: 00</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Drawing Reference Index</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Object.entries(drawingReferences).map(
                    ([ref, description]) => (
                      <div key={ref} className="p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge
                            variant="outline"
                            className="text-xs font-mono"
                          >
                            {ref}
                          </Badge>
                        </div>
                        <div className="text-sm text-gray-700">
                          {description}
                        </div>
                      </div>
                    ),
                  )}
                </div>
              </CardContent>
            </Card>
          </Block>
        </TabsContent>
      </Tabs>

      {/* Progress indicator */}
      <Card className="bg-gradient-to-r from-slate-50 to-gray-50">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-slate-600">
              Technical Drawing Documentation
            </span>
            <span className="text-sm text-slate-500">Complete Drawing Set</span>
          </div>
          <div className="w-full bg-slate-200 rounded-full h-2">
            <div className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full w-full transition-all duration-500"></div>
          </div>
          <div className="mt-3 text-xs text-slate-500 text-center">
            Technical drawings integration complete • Ready for engineering and
            construction
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
