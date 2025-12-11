import React, { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Search,
  Filter,
  Star,
  Zap,
  Award,
  DollarSign,
  TrendingUp,
  CheckCircle,
  AlertCircle,
  Info,
  Settings,
  Gauge,
  ThermometerSun,
  Wind,
  ShoppingCart,
  Heart,
  ArrowLeftRight,
} from "lucide-react";
import {
  hvacEquipment,
  equipmentCategories,
  manufacturers,
  energyRatings,
  Equipment,
  getEquipmentByCategory,
  searchEquipment,
  filterEquipmentBySpecs,
  calculateEquipmentScore,
} from "@/data/hvacEquipment";
import { useHVAC } from "@/context/HVACContext";
import { cn } from "@/lib/utils";

interface EquipmentFilters {
  category: string;
  subcategory: string;
  manufacturer: string;
  energyRating: string;
  minEfficiency: number;
  maxPrice: number;
  minCapacity: number;
  maxCapacity: number;
  features: string[];
}

interface SelectedEquipment {
  equipment: Equipment;
  quantity: number;
  totalPrice: number;
}

export function EquipmentSelection() {
  const { state } = useHVAC();
  const [activeTab, setActiveTab] = useState("search");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedEquipment, setSelectedEquipment] = useState<
    SelectedEquipment[]
  >([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [comparison, setComparison] = useState<string[]>([]);
  const [filters, setFilters] = useState<EquipmentFilters>({
    category: "all-categories",
    subcategory: "all-subcategories",
    manufacturer: "all-manufacturers",
    energyRating: "all-ratings",
    minEfficiency: 70,
    maxPrice: 200000,
    minCapacity: 0,
    maxCapacity: 1000,
    features: [],
  });

  // Calculate project requirements based on current state
  const projectRequirements = useMemo(() => {
    const totalArea =
      parseFloat(state.buildingDimensions.length || "0") *
      parseFloat(state.buildingDimensions.width || "0");
    const coolingLoad = parseFloat(state.projectData.coolingCapacity || "0");
    const heatingLoad = parseFloat(state.projectData.heatingCapacity || "0");

    return {
      area: totalArea,
      coolingCapacity: coolingLoad || totalArea * 0.1, // 100W/m² default
      heatingCapacity: heatingLoad || totalArea * 0.08, // 80W/m² default
      airflow:
        parseFloat(state.projectData.airflowRequirements || "0") ||
        totalArea * 3, // 3 CFM/m²
      maxBudget: 100000, // Default budget
    };
  }, [state]);

  // Filter and search equipment
  const filteredEquipment = useMemo(() => {
    let equipment = Object.values(hvacEquipment);

    // Apply search
    if (searchQuery) {
      equipment = searchEquipment(searchQuery);
    }

    // Apply category filter
    if (filters.category && filters.category !== "all-categories") {
      equipment = equipment.filter((eq) => eq.category === filters.category);
    }

    // Apply subcategory filter
    if (filters.subcategory && filters.subcategory !== "all-subcategories") {
      equipment = equipment.filter(
        (eq) => eq.subcategory === filters.subcategory,
      );
    }

    // Apply manufacturer filter
    if (filters.manufacturer && filters.manufacturer !== "all-manufacturers") {
      equipment = equipment.filter(
        (eq) => eq.manufacturer === filters.manufacturer,
      );
    }

    // Apply energy rating filter
    if (filters.energyRating && filters.energyRating !== "all-ratings") {
      equipment = equipment.filter(
        (eq) => eq.energyRating === filters.energyRating,
      );
    }

    // Apply efficiency filter
    equipment = equipment.filter(
      (eq) => eq.efficiency >= filters.minEfficiency,
    );

    // Apply price filter
    equipment = equipment.filter((eq) => eq.price <= filters.maxPrice);

    // Apply capacity filter for applicable equipment
    equipment = equipment.filter((eq) => {
      const capacity =
        eq.specifications.coolingCapacity ||
        eq.specifications.heatingCapacity ||
        eq.specifications.airflowCapacity ||
        0;
      return capacity >= filters.minCapacity && capacity <= filters.maxCapacity;
    });

    // Calculate and sort by recommendation score
    return equipment
      .map((eq) => ({
        ...eq,
        score: calculateEquipmentScore(eq, projectRequirements),
      }))
      .sort((a, b) => b.score - a.score);
  }, [searchQuery, filters, projectRequirements]);

  // Recommended equipment based on project requirements
  const recommendedEquipment = useMemo(() => {
    return filteredEquipment.slice(0, 6);
  }, [filteredEquipment]);

  const addToSelection = (equipment: Equipment) => {
    setSelectedEquipment((prev) => {
      const existing = prev.find((item) => item.equipment.id === equipment.id);
      if (existing) {
        return prev.map((item) =>
          item.equipment.id === equipment.id
            ? {
                ...item,
                quantity: item.quantity + 1,
                totalPrice: item.equipment.price * (item.quantity + 1),
              }
            : item,
        );
      }
      return [...prev, { equipment, quantity: 1, totalPrice: equipment.price }];
    });
  };

  const removeFromSelection = (equipmentId: string) => {
    setSelectedEquipment((prev) =>
      prev.filter((item) => item.equipment.id !== equipmentId),
    );
  };

  const toggleFavorite = (equipmentId: string) => {
    setFavorites((prev) =>
      prev.includes(equipmentId)
        ? prev.filter((id) => id !== equipmentId)
        : [...prev, equipmentId],
    );
  };

  const toggleComparison = (equipmentId: string) => {
    setComparison((prev) => {
      if (prev.includes(equipmentId)) {
        return prev.filter((id) => id !== equipmentId);
      }
      if (prev.length < 4) {
        return [...prev, equipmentId];
      }
      return prev;
    });
  };

  const totalSelectionCost = selectedEquipment.reduce(
    (sum, item) => sum + item.totalPrice,
    0,
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            Equipment Selection Wizard
          </h2>
          <p className="text-gray-600">
            Find the perfect HVAC equipment for your project
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="bg-blue-50">
            <Info className="w-3 h-3 mr-1" />
            {filteredEquipment.length} Items Found
          </Badge>
          {selectedEquipment.length > 0 && (
            <Badge variant="default" className="bg-green-600">
              <ShoppingCart className="w-3 h-3 mr-1" />$
              {totalSelectionCost.toLocaleString()} Selected
            </Badge>
          )}
        </div>
      </div>

      {/* Project Requirements Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5" />
            Project Requirements
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-3 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">
                {projectRequirements.area.toFixed(0)}m²
              </div>
              <div className="text-sm text-gray-600">Total Area</div>
            </div>
            <div className="text-center p-3 bg-red-50 rounded-lg">
              <div className="text-2xl font-bold text-red-600">
                {projectRequirements.coolingCapacity.toFixed(0)}kW
              </div>
              <div className="text-sm text-gray-600">Cooling Load</div>
            </div>
            <div className="text-center p-3 bg-orange-50 rounded-lg">
              <div className="text-2xl font-bold text-orange-600">
                {projectRequirements.heatingCapacity.toFixed(0)}kW
              </div>
              <div className="text-sm text-gray-600">Heating Load</div>
            </div>
            <div className="text-center p-3 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {projectRequirements.airflow.toFixed(0)}CFM
              </div>
              <div className="text-sm text-gray-600">Airflow Req.</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="search">
            <Search className="w-4 h-4 mr-2" />
            Search & Filter
          </TabsTrigger>
          <TabsTrigger value="recommended">
            <Star className="w-4 h-4 mr-2" />
            Recommended
          </TabsTrigger>
          <TabsTrigger value="compare">
            <ArrowLeftRight className="w-4 h-4 mr-2" />
            Compare ({comparison.length})
          </TabsTrigger>
          <TabsTrigger value="favorites">
            <Heart className="w-4 h-4 mr-2" />
            Favorites ({favorites.length})
          </TabsTrigger>
          <TabsTrigger value="selected">
            <ShoppingCart className="w-4 h-4 mr-2" />
            Selected ({selectedEquipment.length})
          </TabsTrigger>
        </TabsList>

        {/* Search & Filter Tab */}
        <TabsContent value="search" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Filters Sidebar */}
            <Card className="lg:col-span-1">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Filter className="w-4 h-4" />
                  Filters
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Search */}
                <div>
                  <Label htmlFor="search">Search Equipment</Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      id="search"
                      placeholder="Search by name, model, or feature..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                {/* Category */}
                <div>
                  <Label>Category</Label>
                  <Select
                    value={filters.category}
                    onValueChange={(value) =>
                      setFilters((prev) => ({
                        ...prev,
                        category: value,
                        subcategory: "all-subcategories",
                      }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="All Categories" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all-categories">
                        All Categories
                      </SelectItem>
                      {Object.keys(equipmentCategories).map((cat) => (
                        <SelectItem key={cat} value={cat}>
                          {cat}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Subcategory */}
                {filters.category && (
                  <div>
                    <Label>Subcategory</Label>
                    <Select
                      value={filters.subcategory}
                      onValueChange={(value) =>
                        setFilters((prev) => ({ ...prev, subcategory: value }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="All Subcategories" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all-subcategories">
                          All Subcategories
                        </SelectItem>
                        {equipmentCategories[filters.category]?.map(
                          (subcat) => (
                            <SelectItem key={subcat} value={subcat}>
                              {subcat}
                            </SelectItem>
                          ),
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {/* Manufacturer */}
                <div>
                  <Label>Manufacturer</Label>
                  <Select
                    value={filters.manufacturer}
                    onValueChange={(value) =>
                      setFilters((prev) => ({ ...prev, manufacturer: value }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="All Manufacturers" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all-manufacturers">
                        All Manufacturers
                      </SelectItem>
                      {manufacturers.map((mfg) => (
                        <SelectItem key={mfg} value={mfg}>
                          {mfg}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Energy Rating */}
                <div>
                  <Label>Energy Rating</Label>
                  <Select
                    value={filters.energyRating}
                    onValueChange={(value) =>
                      setFilters((prev) => ({ ...prev, energyRating: value }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="All Ratings" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all-ratings">All Ratings</SelectItem>
                      {energyRatings.map((rating) => (
                        <SelectItem key={rating} value={rating}>
                          {rating}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Efficiency Range */}
                <div>
                  <Label>Minimum Efficiency: {filters.minEfficiency}%</Label>
                  <Slider
                    value={[filters.minEfficiency]}
                    onValueChange={([value]) =>
                      setFilters((prev) => ({ ...prev, minEfficiency: value }))
                    }
                    max={100}
                    min={50}
                    step={5}
                    className="mt-2"
                  />
                </div>

                {/* Price Range */}
                <div>
                  <Label>
                    Maximum Price: ${filters.maxPrice.toLocaleString()}
                  </Label>
                  <Slider
                    value={[filters.maxPrice]}
                    onValueChange={([value]) =>
                      setFilters((prev) => ({ ...prev, maxPrice: value }))
                    }
                    max={200000}
                    min={5000}
                    step={5000}
                    className="mt-2"
                  />
                </div>

                <Button
                  variant="outline"
                  onClick={() =>
                    setFilters({
                      category: "all-categories",
                      subcategory: "all-subcategories",
                      manufacturer: "all-manufacturers",
                      energyRating: "all-ratings",
                      minEfficiency: 70,
                      maxPrice: 200000,
                      minCapacity: 0,
                      maxCapacity: 1000,
                      features: [],
                    })
                  }
                  className="w-full"
                >
                  Clear Filters
                </Button>
              </CardContent>
            </Card>

            {/* Equipment Grid */}
            <div className="lg:col-span-3">
              <ScrollArea className="h-[600px]">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredEquipment.map((equipment) => (
                    <EquipmentCard
                      key={equipment.id}
                      equipment={equipment}
                      onAddToSelection={addToSelection}
                      onToggleFavorite={toggleFavorite}
                      onToggleComparison={toggleComparison}
                      isFavorite={favorites.includes(equipment.id)}
                      isInComparison={comparison.includes(equipment.id)}
                      canCompare={comparison.length < 4}
                      score={equipment.score}
                    />
                  ))}
                </div>
              </ScrollArea>
            </div>
          </div>
        </TabsContent>

        {/* Recommended Tab */}
        <TabsContent value="recommended">
          <div className="space-y-4">
            <div className="text-center p-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg">
              <Star className="w-12 h-12 text-yellow-500 mx-auto mb-2" />
              <h3 className="text-lg font-semibold mb-2">
                AI-Powered Recommendations
              </h3>
              <p className="text-gray-600">
                Based on your project requirements, we've selected the best
                equipment options
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {recommendedEquipment.map((equipment, index) => (
                <div key={equipment.id} className="relative">
                  {index === 0 && (
                    <Badge className="absolute -top-2 -right-2 z-10 bg-yellow-500">
                      Best Match
                    </Badge>
                  )}
                  <EquipmentCard
                    equipment={equipment}
                    onAddToSelection={addToSelection}
                    onToggleFavorite={toggleFavorite}
                    onToggleComparison={toggleComparison}
                    isFavorite={favorites.includes(equipment.id)}
                    isInComparison={comparison.includes(equipment.id)}
                    canCompare={comparison.length < 4}
                    score={equipment.score}
                    showScore
                  />
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        {/* Other tabs would continue here... */}
        <TabsContent value="compare">
          <div className="text-center p-8">
            <ArrowLeftRight className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Equipment Comparison</h3>
            <p className="text-gray-600">
              Select up to 4 items to compare side by side
            </p>
          </div>
        </TabsContent>

        <TabsContent value="favorites">
          <div className="text-center p-8">
            <Heart className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Your Favorites</h3>
            <p className="text-gray-600">
              Save equipment you're interested in for later
            </p>
          </div>
        </TabsContent>

        <TabsContent value="selected">
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">Selected Equipment</h3>
              <div className="text-2xl font-bold text-green-600">
                ${totalSelectionCost.toLocaleString()}
              </div>
            </div>

            {selectedEquipment.length === 0 ? (
              <div className="text-center p-8">
                <ShoppingCart className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">
                  No Equipment Selected
                </h3>
                <p className="text-gray-600">
                  Add equipment to your selection to see it here
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {selectedEquipment.map((item) => (
                  <Card key={item.equipment.id}>
                    <CardContent className="p-4">
                      <div className="flex justify-between items-center">
                        <div>
                          <h4 className="font-semibold">
                            {item.equipment.name}
                          </h4>
                          <p className="text-sm text-gray-600">
                            {item.equipment.manufacturer} -{" "}
                            {item.equipment.model}
                          </p>
                        </div>
                        <div className="text-right">
                          <div className="font-semibold">
                            Qty: {item.quantity} × $
                            {item.equipment.price.toLocaleString()}
                          </div>
                          <div className="text-lg font-bold text-green-600">
                            ${item.totalPrice.toLocaleString()}
                          </div>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => removeFromSelection(item.equipment.id)}
                        >
                          Remove
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

interface EquipmentCardProps {
  equipment: Equipment & { score?: number };
  onAddToSelection: (equipment: Equipment) => void;
  onToggleFavorite: (id: string) => void;
  onToggleComparison: (id: string) => void;
  isFavorite: boolean;
  isInComparison: boolean;
  canCompare: boolean;
  score?: number;
  showScore?: boolean;
}

function EquipmentCard({
  equipment,
  onAddToSelection,
  onToggleFavorite,
  onToggleComparison,
  isFavorite,
  isInComparison,
  canCompare,
  score,
  showScore,
}: EquipmentCardProps) {
  return (
    <Card className="h-full hover:shadow-lg transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <CardTitle className="text-lg leading-tight">
              {equipment.name}
            </CardTitle>
            <p className="text-sm text-gray-600 mt-1">
              {equipment.manufacturer} - {equipment.model}
            </p>
          </div>
          <div className="flex gap-1 ml-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onToggleFavorite(equipment.id)}
              className={cn(
                "p-1 h-8 w-8",
                isFavorite ? "text-red-500" : "text-gray-400",
              )}
            >
              <Heart className={cn("w-4 h-4", isFavorite && "fill-current")} />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onToggleComparison(equipment.id)}
              disabled={!canCompare && !isInComparison}
              className={cn(
                "p-1 h-8 w-8",
                isInComparison ? "text-blue-500" : "text-gray-400",
              )}
            >
              <ArrowLeftRight className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-2 mt-2">
          <Badge variant="secondary">{equipment.category}</Badge>
          <Badge variant="outline">{equipment.subcategory}</Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {/* Key Specifications */}
        <div className="grid grid-cols-2 gap-2 text-sm">
          {equipment.specifications.coolingCapacity && (
            <div className="flex items-center gap-1">
              <ThermometerSun className="w-3 h-3 text-blue-500" />
              <span>{equipment.specifications.coolingCapacity}kW</span>
            </div>
          )}
          {equipment.specifications.airflowCapacity && (
            <div className="flex items-center gap-1">
              <Wind className="w-3 h-3 text-green-500" />
              <span>{equipment.specifications.airflowCapacity}CFM</span>
            </div>
          )}
          <div className="flex items-center gap-1">
            <Zap className="w-3 h-3 text-yellow-500" />
            <span>{equipment.efficiency}% Eff.</span>
          </div>
          <div className="flex items-center gap-1">
            <Award className="w-3 h-3 text-purple-500" />
            <span>{equipment.energyRating}</span>
          </div>
        </div>

        {/* Score */}
        {showScore && score !== undefined && (
          <div className="space-y-1">
            <div className="flex justify-between text-sm">
              <span>Match Score</span>
              <span className="font-semibold">{score.toFixed(0)}%</span>
            </div>
            <Progress value={score} className="h-2" />
          </div>
        )}

        {/* Price and Actions */}
        <div className="flex justify-between items-center pt-2 border-t">
          <div className="text-lg font-bold text-green-600">
            ${equipment.price.toLocaleString()}
          </div>
          <Button
            onClick={() => onAddToSelection(equipment)}
            size="sm"
            className="flex items-center gap-1"
          >
            <ShoppingCart className="w-3 h-3" />
            Add
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
