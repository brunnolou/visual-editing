import { cn } from "@/lib/utils";
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { IconTrendingDown, IconTrendingUp } from "@tabler/icons-react";

type GridCardProps = {
  title: string;
  value: string;
  description: string;
  trend: {
    value: string;
    isPositive: boolean;
  };
  footer: {
    mainText: string;
    subText: string;
  };
  className?: string;
};

const GridCard = ({
  title,
  value,
  description,
  trend,
  footer,
  className,
}: GridCardProps) => {
  const TrendIcon = trend.isPositive ? IconTrendingUp : IconTrendingDown;

  return (
    <Card className={cn("@container/card", className)}>
      <CardHeader>
        <CardDescription className="flex gap-1">{title}</CardDescription>
        <CardTitle className="text-3xl font-semibold tabular-nums @[250px]/card:text-3xl">
          {value}
        </CardTitle>
        <CardAction>
          <Badge variant="outline">
            <TrendIcon />

            {trend.value}
          </Badge>
        </CardAction>
      </CardHeader>
      <CardFooter className="items-start text-sm flex flex-col gap-4">
        <div className="line-clamp-1 flex gap-2 font-medium">
          {footer.mainText} <TrendIcon className="size-4" />
        </div>
        <div className="text-muted-foreground">{footer.subText}</div>
      </CardFooter>
    </Card>
  );
};

type SectionCardsProps = {
  className?: string;
};

export function SectionCards({ className }: SectionCardsProps) {
  const cards = [
    {
      title: "Total Revenue",
      value: "$1,250.00",
      description: "Total Revenue",
      trend: {
        value: "+12.5%",
        isPositive: true,
      },
      footer: {
        mainText: "Trending up this month",
        subText: "Visitors for the last 6 months",
      },
    },
    {
      title: "New Customers",
      value: "1,234",
      description: "New Customers",
      trend: {
        value: "-20%",
        isPositive: false,
      },
      footer: {
        mainText: "Down 20% this period",
        subText: "Acquisition needs attention",
      },
    },
    {
      title: "Active Accounts",
      value: "45,678",
      description: "Active Accounts",
      trend: {
        value: "+12.5%",
        isPositive: true,
      },
      footer: {
        mainText: "Strong user retention",
        subText: "Engagement exceed targets",
      },
    },
    {
      title: "Growth Rate",
      value: "4.5%",
      description: "Growth Rate",
      trend: {
        value: "+4.5%",
        isPositive: true,
      },
      footer: {
        mainText: "Steady performance increase",
        subText: "Meets growth projections",
      },
    },
  ];

  return (
    <div className={cn("grid grid-cols-2 gap-4", className)}>
      {cards.map((card) => (
        <GridCard
          key={card.title}
          title={card.title}
          value={card.value}
          description={card.description}
          trend={card.trend}
          footer={card.footer}
        />
      ))}
    </div>
  );
}
