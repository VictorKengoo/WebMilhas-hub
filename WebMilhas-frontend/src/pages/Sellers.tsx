import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Star, Trophy, MessageCircle, Briefcase, Users } from "lucide-react";
import { AppLayout } from "@/components/AppLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useSellers } from "@/hooks/useProfile";

type SellerSort = "rating" | "sales" | "reviews" | "active";

const sortOptions: { id: SellerSort; label: string }[] = [
  { id: "rating", label: "Melhor avaliação" },
  { id: "sales", label: "Mais vendas" },
  { id: "reviews", label: "Mais avaliações" },
  { id: "active", label: "Mais ativos" },
];

const Sellers = () => {
  const navigate = useNavigate();
  const [sort, setSort] = useState<SellerSort>("rating");
  const { data: sellers, isLoading } = useSellers(sort);

  return (
    <AppLayout>
      <div className="px-4 py-4 pb-24">
        <div className="mb-4">
          <h1 className="text-xl font-bold text-foreground">Vendedores</h1>
          <p className="text-sm text-muted-foreground">
            Explore perfis, reputação e solicite sua cotação pelo fluxo oficial.
          </p>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2 mb-4">
          {sortOptions.map((option) => (
            <Button
              key={option.id}
              size="sm"
              variant={sort === option.id ? "default" : "secondary"}
              className="whitespace-nowrap rounded-full"
              onClick={() => setSort(option.id)}
            >
              {option.label}
            </Button>
          ))}
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-28 w-full rounded-2xl" />
            ))}
          </div>
        ) : !sellers || sellers.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <Users className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
              <p className="font-medium text-foreground">Nenhum vendedor encontrado</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {sellers.map((seller) => {
              const sellerName = seller.display_name || seller.full_name || "Vendedor";
              return (
                <Card key={seller.id} className="overflow-hidden">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <Avatar className="h-12 w-12">
                        <AvatarImage src={seller.avatar_url || ""} />
                        <AvatarFallback className="bg-primary/10 text-primary">
                          {sellerName.substring(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-foreground truncate">{sellerName}</p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          <Badge variant="secondary">
                            <Star size={12} className="mr-1" />
                            {(seller.reputation_score || 0).toFixed(1)}
                          </Badge>
                          <Badge variant="secondary">
                            <Trophy size={12} className="mr-1" />
                            {seller.total_sales || 0} vendas
                          </Badge>
                          <Badge variant="secondary">
                            <Briefcase size={12} className="mr-1" />
                            {seller.active_listings_count || 0} anúncios
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 flex gap-2">
                      <Button
                        variant="outline"
                        className="flex-1"
                        onClick={() => navigate(`/seller/${seller.id}`)}
                      >
                        Ver perfil
                      </Button>
                      <Button
                        className="flex-1 btn-sky"
                        onClick={() => navigate("/home")}
                      >
                        <MessageCircle size={16} className="mr-2" />
                        Solicitar cotação
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default Sellers;
